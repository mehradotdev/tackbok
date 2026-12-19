// Closed-form snow for the Home header in the winter holidays: where each flake
// is at a given time (a worklet, drawn on the UI thread) and the static snow
// ledge along the header's bottom edge. Free of React Native imports so it can
// be tested directly.

export type FlakeKind = 'dot' | 'star';

export interface Flake {
  kind: FlakeKind;
  /** Dot radius or star arm length, in dp. */
  size: number;
  /** Peak opacity. */
  alpha: number;
  /** Seconds to fall through the header. */
  fall: number;
  /** Offset of its fall cycle, 0–1. */
  phase: number;
  /** Starting column, 0–1 of the width; it moves on every cycle. */
  column: number;
  /** Sideways sway amplitude, in dp. */
  sway: number;
  /** Turns per second, for stars. */
  spin: number;
}

export interface FlakePose {
  x: number;
  y: number;
  alpha: number;
  /** Radians. */
  rotation: number;
}

/** Stable pseudo-random spread in [0, 1), so every launch looks the same. */
const spread = (index: number, salt: number) => ((index * 37 + salt * 61) % 97) / 97;

export const FLAKE_COUNT = 14;

/** Three sizes, two kinds: mostly dots, every third a six-armed star. */
export const FLAKES: readonly Flake[] = Array.from({ length: FLAKE_COUNT }, (_, i) => {
  const tier = i % 3;
  const kind: FlakeKind = i % 3 === 1 ? 'star' : 'dot';
  return {
    kind,
    size: kind === 'dot' ? [1.2, 1.7, 2.3][tier]! : [3, 3.8, 4.6][tier]!,
    alpha: [0.6, 0.75, 0.9][tier]!,
    // Larger flakes are nearer, so they fall a little faster.
    fall: 7.5 - tier * 1.2 + spread(i, 3) * 2,
    phase: spread(i, 1),
    column: spread(i, 2),
    sway: 3 + spread(i, 4) * 5,
    spin: (spread(i, 5) - 0.5) * 0.3,
  };
});

const GOLDEN = 0.618034;
/** Steady drift to one side, in dp per fall. */
const WIND = 10;
const FADE = 0.12;

/** Seconds over which the snow fades in when it starts. */
const FADE_IN = 0.8;

/**
 * Where `flake` is `t` seconds after the snow started, in a `width` × `height`
 * box. It is already snowing at time 0 (the flakes fade in where they are);
 * with `stopAt`, no flake starts a new fall after that time, so the snow ends
 * once the last ones reach the bottom (by `stopAt + SETTLE_SECONDS`). Returns
 * alpha 0 when hidden.
 */
export function flakePose(
  flake: Flake,
  t: number,
  width: number,
  height: number,
  stopAt: number | null = null,
): FlakePose {
  'worklet';
  const cycle = t / flake.fall + flake.phase;
  const n = Math.floor(cycle);
  const u = cycle - n;
  const start = (n - flake.phase) * flake.fall;
  const hidden = stopAt !== null && start > stopAt;
  const reach = flake.size + flake.sway;
  const column = (flake.column + n * GOLDEN) % 1;
  const x =
    -reach +
    column * (width + 2 * reach) +
    flake.sway * Math.sin(u * Math.PI * 2 + flake.phase * 6) +
    WIND * (u - 0.5);
  const y = -flake.size + (height + 2 * flake.size) * u;
  const fade = Math.min(1, u / FADE, (1 - u) / FADE, t / FADE_IN);
  return {
    x,
    y,
    alpha: hidden ? 0 : flake.alpha * fade,
    rotation: flake.spin * t * Math.PI * 2,
  };
}

/** The longest a flake takes to fall: after `stopAt` plus this, no snow is left. */
export const SETTLE_SECONDS = Math.max(...FLAKES.map((flake) => flake.fall));

// ── Ledge ─────────────────────────────────────────────────────────────────

type Range = readonly [number, number];

/** Room for snow above the header's bottom edge, and below it, in dp. */
export const LEDGE_ABOVE = 16;
export const LEDGE_BELOW = 9;
export const LEDGE_HEIGHT = LEDGE_ABOVE + LEDGE_BELOW;
/** The most the snow may hang below the edge, clear of the first date pill. */
export const LEDGE_MAX_OVERHANG = 7;
/**
 * The cloud and avatar buttons sit within this span from the header's end
 * edge, in dp (a wider gap between them on tablets): the snow stays low here.
 */
const ICONS_FROM_END: Range = [8, 112];

const smoothStep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** An elliptical cap: 1 at the centre, 0 at ±1 and beyond. */
const cap = (s: number, power: number) =>
  Math.abs(s) >= 1 ? 0 : Math.sqrt(1 - s * s) ** power;

const pick = ([low, high]: Range, r: number) => low + (high - low) * r;

interface LedgeStyle {
  /** Snow depth under the mounds, by position across the width (0–1). */
  base: (u: number) => number;
  /** Scales mound heights by position (0–1). */
  weight: (u: number) => number;
  radius: Range;
  height: Range;
  /** Distance to the next mound, in radii. */
  step: Range;
  /** Share of mounds left out, for thin stretches. */
  gapChance: number;
  /** Highest mound under the cloud and avatar buttons. */
  iconCap: number;
  corner: { radius: number; height: number };
  roundness: number;
  /** How far the rim hangs below the edge between drips. */
  lip: number;
  dripWeight: (u: number) => number;
  dripChance: number;
  dripGap: Range;
  dripHalf: Range;
  dripLength: Range;
}

/** Separate clumps with thin stretches between them. */
const CLUMPS: LedgeStyle = {
  base: () => 2.2,
  weight: (u) => 0.65 + 0.45 * smoothStep(0.35, 1, u),
  radius: [6, 12],
  height: [4, 8.5],
  step: [1, 2],
  gapChance: 0.28,
  iconCap: 5,
  corner: { radius: 15, height: 10.5 },
  roundness: 0.9,
  lip: 2.2,
  dripWeight: (u) => 0.7 + 0.4 * u,
  dripChance: 0.65,
  dripGap: [16, 52],
  dripHalf: [3.5, 7],
  dripLength: [3, 6.5],
};

/** A wind-blown drift that deepens away from the icons. */
const DRIFT: LedgeStyle = {
  base: (u) => 1.5 + 4.5 * smoothStep(0.05, 1, u),
  weight: (u) => 0.3 + 0.9 * smoothStep(0.15, 1, u),
  radius: [8, 16],
  height: [2.5, 6],
  step: [0.8, 1.2],
  gapChance: 0.05,
  iconCap: 3,
  corner: { radius: 22, height: 8 },
  roundness: 1,
  lip: 2,
  dripWeight: (u) => 0.15 + 0.95 * smoothStep(0.2, 1, u),
  dripChance: 0.9,
  dripGap: [20, 44],
  dripHalf: [3, 6],
  dripLength: [2, 6.5],
};

interface Mound {
  at: number;
  radius: number;
  height: number;
}

function mounds(width: number, style: LedgeStyle, salt: number): Mound[] {
  const list: Mound[] = [];
  let x = -4 + 8 * spread(salt, 3);
  for (let i = 0; x < width + 20; i++) {
    const r = (k: number) => spread(i * 3 + salt * 11, k);
    const weight = style.weight(x / width);
    const radius = pick(style.radius, r(1));
    let height = pick(style.height, r(2)) * weight;
    if (x >= ICONS_FROM_END[0] && x <= ICONS_FROM_END[1]) {
      height = Math.min(height, style.iconCap);
    }
    if (r(4) > style.gapChance) {
      list.push({ at: x, radius: radius * (0.7 + 0.3 * weight), height });
    }
    x += radius * pick(style.step, r(5));
  }
  list.push({ at: width + 6, ...style.corner });
  return list;
}

interface Drip {
  at: number;
  half: number;
  length: number;
}

function drips(width: number, style: LedgeStyle, salt: number): Drip[] {
  const list: Drip[] = [];
  let x = 10 + 20 * spread(salt, 5);
  for (let i = 0; x < width; i++) {
    const r = (k: number) => spread(i * 5 + salt * 17, k);
    const weight = style.dripWeight(x / width);
    if (r(1) < style.dripChance * weight) {
      list.push({
        at: x,
        half: pick(style.dripHalf, r(2)),
        length: pick(style.dripLength, r(3)) * (0.6 + 0.4 * weight),
      });
    }
    x += pick(style.dripGap, r(4));
  }
  return list;
}

/**
 * How high the snow rises above the edge and hangs below it at each x, where
 * x runs from the icons' end of the header (0) to the far end (`width`).
 */
function profile(width: number, style: LedgeStyle, salt: number) {
  const tops = mounds(width, style, salt);
  const hangs = drips(width, style, salt + 1);
  const highest = (values: number[]) => values.reduce((a, b) => Math.max(a, b), 0);
  return {
    rise: (x: number) =>
      style.base(x / width) +
      highest(tops.map((m) => m.height * cap((x - m.at) / m.radius, style.roundness))),
    hang: (x: number) =>
      style.lip + highest(hangs.map((d) => d.length * cap((x - d.at) / d.half, 0.9))),
  };
}

const clampY = (y: number) => Math.min(LEDGE_ABOVE + LEDGE_MAX_OVERHANG, Math.max(0, y));

/** A smooth closed path through the top points, then the bottom points back. */
function smoothOutline(top: [number, number][], bottom: [number, number][]) {
  const fmt = (v: number) => Math.round(v * 100) / 100;
  const curve = (points: [number, number][]) => {
    let d = '';
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[Math.max(0, i - 1)]!;
      const p1 = points[i]!;
      const p2 = points[i + 1]!;
      const p3 = points[Math.min(points.length - 1, i + 2)]!;
      // Catmull-Rom to cubic Bézier. A cubic stays within its control points,
      // so clamping them keeps the curve inside the box and the overhang limit.
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, clampY(p1[1] + (p2[1] - p0[1]) / 6)];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, clampY(p2[1] - (p3[1] - p1[1]) / 6)];
      d += `C${fmt(c1[0]!)} ${fmt(c1[1]!)} ${fmt(c2[0]!)} ${fmt(c2[1]!)} ${fmt(p2[0])} ${fmt(p2[1])}`;
    }
    return d;
  };
  const [startX, startY] = top[0]!;
  const [bottomX, bottomY] = bottom[0]!;
  return `M${fmt(startX)} ${fmt(startY)}${curve(top)}L${fmt(bottomX)} ${fmt(bottomY)}${curve(bottom)}Z`;
}

/**
 * The ledge for a header `width` dp wide, in a box LEDGE_HEIGHT tall whose
 * y = LEDGE_ABOVE is the header's bottom edge: a deep wind drift on the left
 * blends into chunky clumps with thin gaps on the right, which stay low under
 * the cloud and avatar buttons, with rounded drips hanging over the edge.
 * Mirror it in RTL, where those buttons are on the left. `body` is the whole cap (drawn in its shade colour)
 * and `crest` its upper part (drawn lighter over it). The same width always
 * gives the same shape.
 */
export function snowLedgePaths(width: number) {
  // The profiles run from the icons' end, so x here is measured from the right.
  const near = profile(width, CLUMPS, 1);
  const far = profile(width, DRIFT, 1);
  const mix = (e: number) => smoothStep(0.38, 0.68, e / width);
  const rise = (x: number) => {
    const e = width - x;
    return near.rise(e) * (1 - mix(e)) + far.rise(e) * mix(e);
  };
  const hang = (x: number) => {
    const e = width - x;
    return (
      near.hang(e) * (1 - mix(e)) + far.hang(e) * mix(e) + 0.5 * Math.sin(e / 13 + 1)
    );
  };
  const step = 2;
  const xs: number[] = [];
  for (let x = -step; x < width + step; x += step) xs.push(x);
  xs.push(width + step);
  const topY = (x: number) => LEDGE_ABOVE - Math.min(LEDGE_ABOVE - 0.5, rise(x));
  // Long drips ease toward the limit rather than being cut flat.
  const knee = LEDGE_MAX_OVERHANG - 2;
  const overhang = (h: number) => (h <= knee ? h : knee + 2 * Math.tanh((h - knee) / 2));
  const bottomY = (x: number) => LEDGE_ABOVE + overhang(hang(x));
  const top = xs.map((x): [number, number] => [x, topY(x)]);
  const reversed = [...xs].reverse();
  const body = smoothOutline(
    top,
    reversed.map((x): [number, number] => [x, bottomY(x)]),
  );
  // The crest leaves a rim of shade along the bottom and the tips of the drips.
  const crest = smoothOutline(
    top,
    reversed.map((x): [number, number] => [
      x,
      Math.max(topY(x) + 1.5, LEDGE_ABOVE + 0.3 + (bottomY(x) - LEDGE_ABOVE) * 0.35),
    ]),
  );
  return { body, crest };
}
