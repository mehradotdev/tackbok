import { useMemo, type ReactNode } from 'react';
import {
  Group,
  Oval,
  Path,
  LinearGradient,
  RadialGradient,
  Skia,
  vec,
} from 'react-native-skia';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import { SHADOW_ART } from './shadow-art.generated';
import { shadowPose } from './shadow-motion';

type Node = {
  tag: string;
  id: string;
  children?: Node[];
  clip?: string;
  d?: string;
  fill?: string;
  stroke?: string;
  'stroke-width'?: string;
  opacity?: string;
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  angle?: number;
  tailLeft?: string;
  tailRight?: string;
};
/** The pose, one shared value per part: an update wakes only what follows that
 *  part, so while Shadow idles (turn, gaze, tilt and mouth at rest) the outlines
 *  and the head aren't worked out again on every frame (#359). */
type Pose = Record<keyof ReturnType<typeof shadowPose>, SharedValue<number>>;
const rest = SHADOW_ART.rest as unknown as {
  groups: Record<string, Node>;
  clips: Record<string, string>;
};
const middle = SHADOW_ART.middle as unknown as typeof rest;
const front = SHADOW_ART.front as unknown as typeof rest;
function mix(a: number, b: number, t: number) {
  'worklet';
  return a + (b - a) * t;
}
function via(a: number, m: number, b: number, t: number) {
  'worklet';
  return t < 0.5 ? mix(a, m, t * 2) : mix(m, b, t * 2 - 1);
}
function makePath(d: string) {
  const path = Skia.Path.MakeFromSVGString(d);
  if (!path) throw new Error('Invalid Shadow SVG path');
  return path;
}
function Gradient({ fill }: { fill: string }) {
  const name = fill.slice(5, -1) as keyof typeof SHADOW_ART.gradients;
  const g = SHADOW_ART.gradients[name];
  return (
    <LinearGradient
      start={vec(...g.start)}
      end={vec(...g.end)}
      colors={[...g.colors]}
      positions={[...g.positions]}
    />
  );
}
function ShapePath({ a, m, b, pose }: { a: Node; m: Node; b: Node; pose: Pose }) {
  const paths = useMemo(() => {
    const start = makePath(a.d!);
    const end = makePath(b.d!);
    const mid = makePath(m.d!);
    if (!start.isInterpolatable(mid) || !mid.isInterpolatable(end))
      throw new Error(`Shadow path topology mismatch: ${a.id}`);
    return {
      start,
      mid,
      end,
      left: a.tailLeft ? makePath(a.tailLeft) : null,
      right: a.tailRight ? makePath(a.tailRight) : null,
    };
  }, [a, m, b]);
  const { turn, tail } = pose;
  const { start, mid, end, left, right } = paths;
  // Only the tail's outlines follow `tail`; the rest wait for a turn.
  const driver = left && right ? tail : turn;
  const path = useDerivedValue(() => {
    const t = driver.value;
    if (left && right) return left.interpolate(right, (1 - t) / 2) ?? start;
    return (
      (t < 0.5 ? start.interpolate(mid, 1 - t * 2) : mid.interpolate(end, 2 - t * 2)) ??
      start
    );
  });
  return (
    <Group opacity={Number(a.opacity ?? 1)}>
      {a.fill !== 'none' && (
        <Path path={path} color={a.fill?.startsWith('url') ? undefined : a.fill}>
          {a.fill?.startsWith('url') && <Gradient fill={a.fill} />}
        </Path>
      )}
      {a.stroke !== 'none' && (
        <Path
          path={path}
          color={a.stroke?.startsWith('url') ? undefined : a.stroke}
          style="stroke"
          strokeWidth={Number(a['stroke-width'])}
          strokeCap="round"
          strokeJoin="round">
          {a.stroke?.startsWith('url') && <Gradient fill={a.stroke} />}
        </Path>
      )}
    </Group>
  );
}
function Pupil({ a, m, b, pose }: { a: Node; m: Node; b: Node; pose: Pose }) {
  const { turn, gaze: gazeValue } = pose;
  const transform = useDerivedValue(() => {
    const p = { turn: turn.value };
    const near = a.cx! < 650;
    const gaze = gazeValue.value * (1 - p.turn);
    return [
      { translateX: via(a.cx!, m.cx!, b.cx!, p.turn) - gaze * (near ? 20 : 8) },
      { translateY: via(a.cy!, m.cy!, b.cy!, p.turn) + gaze * (near ? 18 : 17) },
      { rotate: (via(a.angle ?? 0, m.angle ?? 0, b.angle ?? 0, p.turn) * Math.PI) / 180 },
      { scaleX: via(a.rx!, m.rx!, b.rx!, p.turn) / a.rx! },
      { scaleY: via(a.ry!, m.ry!, b.ry!, p.turn) / a.ry! },
    ];
  });
  return (
    <Group transform={transform}>
      <Oval x={-a.rx!} y={-a.ry!} width={a.rx! * 2} height={a.ry! * 2} color={a.fill} />
    </Group>
  );
}
type LayerProps = { a: Node; m: Node; b: Node; pose: Pose };

function Layer({ a, m, b, pose }: LayerProps) {
  if (a.tag === 'path') return <ShapePath a={a} m={m} b={b} pose={pose} />;
  if (a.tag === 'ellipse') return <Pupil a={a} m={m} b={b} pose={pose} />;
  const children = a.children?.map((child, i) => (
    <Layer key={i} a={child} m={m.children![i]} b={b.children![i]} pose={pose} />
  ));
  if (a.id === 'head') return <Head pose={pose}>{children}</Head>;
  if (
    a.id === 'near-ear' ||
    a.id === 'far-ear' ||
    a.id === 'near-eye' ||
    a.id === 'far-eye'
  )
    return (
      <Feature id={a.id} pose={pose}>
        {children}
      </Feature>
    );
  if (a.clip)
    return (
      <ClippedLayer a={a} m={m} b={b} pose={pose}>
        {children}
      </ClippedLayer>
    );
  return <Group>{children}</Group>;
}

function ClippedLayer({ a, m, b, pose, children }: LayerProps & { children: ReactNode }) {
  const clips = useMemo(
    () => ({
      a: makePath(rest.clips[a.clip!]),
      m: makePath(middle.clips[m.clip!]),
      b: makePath(front.clips[b.clip!]),
    }),
    [a, m, b],
  );
  const { turn } = pose;
  const clip = useDerivedValue(
    () =>
      (turn.value < 0.5
        ? clips.a.interpolate(clips.m, 1 - turn.value * 2)
        : clips.m.interpolate(clips.b, 2 - turn.value * 2)) ?? clips.a,
  );
  return <Group clip={clip}>{children}</Group>;
}

/** An ear or eye, which turns or blinks about a pivot that moves with the turn. */
function Feature({
  id,
  pose,
  children,
}: {
  id: 'near-ear' | 'far-ear' | 'near-eye' | 'far-eye';
  pose: Pose;
  children: ReactNode;
}) {
  const { turn, ear, blink } = pose;
  const origin = useDerivedValue(() => {
    const t = turn.value;
    if (id === 'near-ear') return { x: mix(506, 510, t), y: mix(275, 253, t) };
    if (id === 'far-ear') return { x: mix(689, 747, t), y: mix(191, 242, t) };
    const near = id === 'near-eye';
    return {
      x: mix(near ? 580 : 727, near ? 566 : 717, t),
      y: mix(near ? 315 : 240, 321, t),
    };
  });
  const transform = useDerivedValue(() => {
    if (id === 'near-ear') return [{ rotate: ear.value }];
    if (id === 'far-ear') return [{ scale: 1 }];
    const angle = (id === 'near-eye' ? -0.205 : -0.99) * (1 - turn.value);
    // Close in the eye's local axes, then restore its orientation.
    return [
      { rotate: angle },
      { scaleY: Math.max(0.055, 1 - blink.value) },
      { rotate: -angle },
    ];
  });
  return (
    <Group transform={transform} origin={origin}>
      {children}
    </Group>
  );
}

const HEAD_PIVOT = vec(653, 431);
const MOUTH_PIVOT = vec(642, 395);

function Head({ pose, children }: { pose: Pose; children: ReactNode }) {
  const { tilt, mouth } = pose;
  const transform = useDerivedValue(() => [{ rotate: tilt.value }]);
  const mouthTransform = useDerivedValue(() => [{ scaleY: 0.3 + mouth.value * 0.7 }]);
  return (
    <Group transform={transform} origin={HEAD_PIVOT}>
      {children}
      <Group opacity={mouth} origin={MOUTH_PIVOT} transform={mouthTransform}>
        <Oval x={615} y={383} width={54} height={56} color="#281C2D" />
        <Oval x={626} y={417} width={32} height={15} color="#B58B9D" />
      </Group>
    </Group>
  );
}

export function ShadowCatArt({
  idle,
  performance,
  variant,
}: {
  idle: SharedValue<number>;
  performance: SharedValue<number>;
  variant: SharedValue<number>;
}) {
  const all = useDerivedValue(() =>
    shadowPose(performance.value, variant.value, idle.value),
  );
  // Setting a number to the value it already has wakes nothing.
  const pose: Pose = {
    gaze: useDerivedValue(() => all.value.gaze),
    turn: useDerivedValue(() => all.value.turn),
    tilt: useDerivedValue(() => all.value.tilt),
    blink: useDerivedValue(() => all.value.blink),
    mouth: useDerivedValue(() => all.value.mouth),
    tail: useDerivedValue(() => all.value.tail),
    ear: useDerivedValue(() => all.value.ear),
  };
  return (
    <>
      <Group
        transform={[
          { translateX: 583 },
          { translateY: 834 },
          { scaleX: 337 },
          { scaleY: 612 },
        ]}>
        <Oval x={-1} y={-1} width={2} height={2}>
          <RadialGradient
            c={vec(0, 0)}
            r={1}
            colors={[
              'rgba(148,117,170,0.16)',
              'rgba(131,96,151,0.07)',
              'rgba(131,96,151,0)',
            ]}
            positions={[0, 0.65, 1]}
          />
        </Oval>
      </Group>
      <Group
        transform={[
          { translateX: 630 },
          { translateY: 271 },
          { scaleX: 296 },
          { scaleY: 252 },
        ]}>
        <Oval x={-1} y={-1} width={2} height={2}>
          <RadialGradient
            c={vec(0, 0)}
            r={1}
            colors={[
              'rgba(148,117,170,0.16)',
              'rgba(131,96,151,0.07)',
              'rgba(131,96,151,0)',
            ]}
            positions={[0, 0.65, 1]}
          />
        </Oval>
      </Group>
      <Layer
        a={rest.groups.null}
        m={middle.groups.null}
        b={front.groups.null}
        pose={pose}
      />
    </>
  );
}
