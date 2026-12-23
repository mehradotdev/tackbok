import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import {
  Canvas,
  createPicture,
  Picture,
  Skia,
  StrokeCap,
  type SkCanvas,
  type SkPaint,
  type SkPath,
} from 'react-native-skia';
import {
  CONFETTI_SECONDS,
  createConfetti,
  getConfettiColors,
  getConfettiCount,
  getConfettiPose,
  getConfettiShapes,
  getStillConfetti,
  STILL_SCATTER_SECONDS,
  type ConfettiParticle,
  type ConfettiShape,
  type Rect,
} from '~/lib/milestone-confetti';
import { useCanDrawSkia } from '~/lib/skiaGpu';

/** Lets the dialog's fade-in start first; also covers Android's late first Skia draw. */
const START_DELAY_MS = 150;

function makeShapePath(shape: ConfettiShape): SkPath {
  switch (shape) {
    case 'strip':
      return Skia.PathBuilder.Make()
        .addRRect(Skia.RRectXY(Skia.XYWHRect(-2.2, -6, 4.4, 12), 1, 1))
        .build();
    case 'circle':
      return Skia.PathBuilder.Make().addCircle(0, 0, 3.6).build();
    case 'square':
      return Skia.PathBuilder.Make()
        .addRect(Skia.XYWHRect(-3.3, -3.3, 6.6, 6.6))
        .build();
    case 'heart':
      return (
        Skia.Path.MakeFromSVGString(
          'M0 4.5C-7 -0.5 -4.5 -6.5 0 -3C4.5 -6.5 7 -0.5 0 4.5Z',
        ) ?? makeShapePath('circle')
      );
    case 'snowflake': {
      const builder = Skia.PathBuilder.Make();
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        builder.moveTo(-Math.cos(a) * 5.5, -Math.sin(a) * 5.5);
        builder.lineTo(Math.cos(a) * 5.5, Math.sin(a) * 5.5);
      }
      const lines = builder.build();
      return Skia.Path.Stroke(lines, { width: 1.5, cap: StrokeCap.Round }) ?? lines;
    }
  }
}

function drawConfetti(
  canvas: SkCanvas,
  particles: ConfettiParticle[],
  paths: SkPath[],
  paints: SkPaint[],
  t: number,
) {
  'worklet';
  for (const particle of particles) {
    const pose = getConfettiPose(particle, t);
    if (pose.alpha <= 0.01) continue;
    const paint = paints[particle.color]!;
    paint.setAlphaf(pose.alpha);
    canvas.save();
    canvas.translate(pose.x, pose.y);
    canvas.rotate((pose.rotation * 180) / Math.PI, 0, 0);
    // A flat piece seen edge-on is still a sliver, never invisible.
    const flip = Math.abs(pose.scaleX) < 0.15 ? 0.15 : pose.scaleX;
    canvas.scale(flip * particle.size, particle.size);
    canvas.drawPath(paths[particle.shape]!, paint);
    canvas.restore();
  }
}

type MilestoneConfettiProps = {
  /** The card, in this layer's coordinates. */
  card: Rect;
  themeId: string;
  journaledDays: number;
  /** Reduce Motion: a still scatter around (never on) the card instead of a burst. */
  still: boolean;
  onFinish?: () => void;
};

/**
 * One Skia canvas over the milestone dialog; it takes no touches. Every frame
 * re-records a single picture on the UI thread from the closed-form poses, so
 * the JS thread is idle while it plays. A phone Skia can't draw on gets none.
 */
export function MilestoneConfetti(props: MilestoneConfettiProps) {
  return useCanDrawSkia() ? <Confetti {...props} /> : null;
}

function Confetti({
  card,
  themeId,
  journaledDays,
  still,
  onFinish,
}: MilestoneConfettiProps) {
  const { width, height } = useWindowDimensions();
  const { top } = useSafeAreaInsets();
  // A burst keeps the card it started from: a later layout change (such as
  // the "sharing is not available" note) must not make pieces jump. A still
  // scatter follows the card so it never ends up on a card that grew.
  const [burstOrigin] = React.useState(card);
  const origin = still ? card : burstOrigin;
  const bounds = React.useMemo(() => ({ width, height }), [width, height]);
  const shapes = React.useMemo(() => getConfettiShapes(themeId), [themeId]);
  const colors = React.useMemo(() => getConfettiColors(themeId), [themeId]);
  const paths = React.useMemo(() => shapes.map(makeShapePath), [shapes]);
  const paints = React.useMemo(
    () =>
      colors.map((color) => {
        const paint = Skia.Paint();
        paint.setAntiAlias(true);
        paint.setColor(Skia.Color(color));
        return paint;
      }),
    [colors],
  );
  const particles = React.useMemo(() => {
    const burst = createConfetti({
      card: origin,
      count: getConfettiCount(journaledDays),
      shapeCount: shapes.length,
      colorCount: colors.length,
      seed: journaledDays,
    });
    return still ? getStillConfetti(burst, origin, top) : burst;
  }, [origin, journaledDays, shapes.length, colors.length, still, top]);

  const time = useSharedValue(still ? STILL_SCATTER_SECONDS : 0);

  React.useEffect(() => {
    if (still) return;
    const finish = () => onFinish?.();
    time.value = withDelay(
      START_DELAY_MS,
      withTiming(
        CONFETTI_SECONDS,
        {
          duration: CONFETTI_SECONDS * 1000,
          easing: Easing.linear,
          // `still` is the Reduce Motion variant; the burst itself always plays.
          reduceMotion: ReduceMotion.Never,
        },
        (finished) => {
          if (finished) scheduleOnRN(finish);
        },
      ),
      ReduceMotion.Never,
    );
    return () => cancelAnimation(time);
  }, [still, time, onFinish]);

  const picture = useDerivedValue(() =>
    createPicture(
      (canvas) => drawConfetti(canvas, particles, paths, paints, time.value),
      bounds,
    ),
  );

  return (
    <View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      // Above the dialog's content container (z-50).
      style={[StyleSheet.absoluteFill, { zIndex: 60 }]}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Picture picture={picture} />
      </Canvas>
    </View>
  );
}
