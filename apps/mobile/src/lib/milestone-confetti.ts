import { getThemeDefinition } from '~/lib/theme/theme-tokens';
import { getThemeConfig } from '~/lib/theme';

/**
 * Pure maths for the milestone card's confetti burst: which colours and shapes
 * a theme gets, where each piece starts, and where it is at time `t`. The
 * drawing lives in `components/milestone-confetti.tsx`.
 */

export type ConfettiShape = 'strip' | 'circle' | 'square' | 'heart' | 'snowflake';
export type Rect = { x: number; y: number; width: number; height: number };

export type ConfettiParticle = {
  x0: number;
  y0: number;
  vx: number;
  vy: number;
  delay: number;
  /** Seconds the piece is visible before it has fully faded. */
  life: number;
  /** The piece has faded out by the time it falls to this y. */
  floor: number;
  rotation0: number;
  spin: number;
  flipSpeed: number;
  flipPhase: number;
  swayAmplitude: number;
  swaySpeed: number;
  size: number;
  shape: number;
  color: number;
};

export type ConfettiPose = {
  x: number;
  y: number;
  /** Radians. */
  rotation: number;
  /** -1..1: the cosine "twist" of a strip or a flipping disc. */
  scaleX: number;
  alpha: number;
};

/** Longest a burst runs, in seconds; every piece has faded by then. */
export const CONFETTI_SECONDS = 3.2;
/** The moment of the burst a still Reduce Motion scatter shows. */
export const STILL_SCATTER_SECONDS = 0.5;

const GRAVITY = 600; // pt/s²
const DRAG = 2.4; // 1/s: terminal fall speed is GRAVITY / DRAG = 250 pt/s
const FADE_SECONDS = 0.6;
/** Points over which a piece fades as it nears its floor. */
const FLOOR_FADE = 70;
/**
 * Pieces are gone this far above the dialog's bottom edge, clear of the
 * "Share achievement" button (about 70 pt with the dialog's padding).
 */
export const CONFETTI_FLOOR_INSET = 110;

/** Bigger milestones get a bigger burst: every hundred, then every 25. */
export function getConfettiCount(journaledDays: number): number {
  if (journaledDays >= 100 && journaledDays % 100 === 0) return 150;
  if (journaledDays >= 25) return 115;
  return 85;
}

export function getConfettiShapes(themeId: string): ConfettiShape[] {
  const shapes: ConfettiShape[] = ['strip', 'strip', 'circle', 'square', 'heart'];
  if (getThemeConfig(themeId).id === 'christmas') shapes.push('snowflake', 'snowflake');
  return shapes;
}

// --- colour ---------------------------------------------------------------

type Rgb = [number, number, number];

function parseHex(hex: string): Rgb {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? [...value].map((c) => c + c).join('') : value;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as Rgb;
}

function toHex(rgb: Rgb): string {
  return `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;
}

function mix(a: Rgb, b: Rgb, amount: number): Rgb {
  return [0, 1, 2].map((i) => a[i]! + (b[i]! - a[i]!) * amount) as Rgb;
}

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(parseHex(a)), luminance(parseHex(b))].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

/** The app screen under the dialog's `bg-black/50` overlay. */
export function getDimmedBackground(background: string): string {
  return toHex(mix(parseHex(background), [0, 0, 0], 0.5));
}

/**
 * Confetti is decoration, so it does not need text contrast, only to stand
 * out from the dimmed screen it falls over.
 */
export const CONFETTI_MIN_CONTRAST = 2.5;

/**
 * Lightens or darkens a colour, whichever needs the smaller change, until it
 * stands out; a small change keeps the theme's hue.
 */
function ensureVisible(color: string, against: string): string {
  if (contrastRatio(color, against) >= CONFETTI_MIN_CONTRAST) return color;
  const start = parseHex(color);
  for (let step = 1; step <= 20; step++) {
    const candidates = [
      toHex(mix(start, [255, 255, 255], step / 20)),
      toHex(mix(start, [0, 0, 0], step / 20)),
    ].sort((a, b) => contrastRatio(b, against) - contrastRatio(a, against));
    if (contrastRatio(candidates[0]!, against) >= CONFETTI_MIN_CONTRAST) {
      return candidates[0]!;
    }
  }
  return contrastRatio('#ffffff', against) >= contrastRatio('#000000', against)
    ? '#ffffff'
    : '#000000';
}

/**
 * Starts from the big number's colour (the theme foreground) and adds the
 * primary and ring colours and a lighter and a darker tint of the number, each
 * nudged until it shows on the dimmed screen.
 */
export function getConfettiColors(themeId: string): string[] {
  const { tokens } = getThemeDefinition(getThemeConfig(themeId).id);
  const foreground = parseHex(tokens['--color-foreground']);
  const dimmed = getDimmedBackground(tokens['--color-background']);
  return [
    tokens['--color-foreground'],
    tokens['--color-primary'],
    tokens['--color-ring'],
    toHex(mix(foreground, [255, 255, 255], 0.45)),
    toHex(mix(foreground, [0, 0, 0], 0.35)),
  ].map((color) => ensureVisible(color, dimmed));
}

// --- motion ---------------------------------------------------------------

/** Small deterministic PRNG (mulberry32) so a burst is reproducible in tests. */
function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A fountain from just under the card's top edge: pieces shoot up over the
 * dimmed screen, then drift down across the card and fade before they could
 * get in the way. They never take touches (the layer has no pointer events).
 */
export function createConfetti({
  card,
  count,
  shapeCount,
  colorCount,
  seed = 1,
}: {
  card: Rect;
  count: number;
  shapeCount: number;
  colorCount: number;
  seed?: number;
}): ConfettiParticle[] {
  const random = createRandom(seed);
  const between = (min: number, max: number) => min + (max - min) * random();
  return Array.from({ length: count }, () => {
    const across = random();
    return {
      x0: card.x + card.width * (0.1 + 0.8 * across),
      y0: card.y + 24,
      // Fan outward: pieces on the left lean left, on the right lean right.
      vx: (across - 0.5) * between(300, 700) + between(-90, 90),
      vy: -between(420, 860),
      delay: between(0, 0.25),
      life: between(CONFETTI_SECONDS - 0.8, CONFETTI_SECONDS - 0.25),
      floor: card.y + card.height - CONFETTI_FLOOR_INSET,
      rotation0: between(0, Math.PI * 2),
      spin: between(-5, 5),
      flipSpeed: between(5, 11),
      flipPhase: between(0, Math.PI * 2),
      swayAmplitude: between(8, 26),
      swaySpeed: between(2, 4.5),
      size: between(1.25, 1.75),
      shape: Math.floor(random() * shapeCount),
      color: Math.floor(random() * colorCount),
    };
  });
}

/** True when a point lies on the card (with a margin), where a still piece would sit on text. */
export function isOnCard(x: number, y: number, card: Rect, margin = 8): boolean {
  return (
    x > card.x - margin &&
    x < card.x + card.width + margin &&
    y > card.y - margin &&
    y < card.y + card.height + margin
  );
}

/**
 * Farthest a drawn piece reaches from its centre: the 5.5 pt snowflake arm or
 * strip corner at the largest size (1.75x), rounded up.
 */
export const CONFETTI_PIECE_RADIUS = 12;

/**
 * Reduce Motion: the burst frozen just after launch, keeping only pieces that
 * landed wholly around the card, never on it, and below `top` (the status bar).
 */
export function getStillConfetti(particles: ConfettiParticle[], card: Rect, top = 0) {
  return particles.filter((particle) => {
    const pose = getConfettiPose(particle, STILL_SCATTER_SECONDS);
    return (
      pose.alpha > 0 &&
      pose.y - CONFETTI_PIECE_RADIUS > top &&
      !isOnCard(pose.x, pose.y, card, CONFETTI_PIECE_RADIUS)
    );
  });
}

/** Where a piece is `t` seconds into the burst (closed form, no integration). */
export function getConfettiPose(p: ConfettiParticle, t: number): ConfettiPose {
  'worklet';
  const local = t - p.delay;
  if (local <= 0) return { x: p.x0, y: p.y0, rotation: 0, scaleX: 1, alpha: 0 };
  // Linear drag: the launch speed decays while gravity reaches terminal speed.
  const decay = (1 - Math.exp(-DRAG * local)) / DRAG;
  const terminal = GRAVITY / DRAG;
  const settle = Math.min(1, local * 1.5);
  const x =
    p.x0 + p.vx * decay + p.swayAmplitude * Math.sin(p.swaySpeed * local) * settle;
  const y = p.y0 + terminal * local + (p.vy - terminal) * decay;
  const fade = Math.min(
    1,
    Math.max(0, (p.life - local) / FADE_SECONDS),
    Math.max(0, (p.floor - y) / FLOOR_FADE),
  );
  return {
    x,
    y,
    rotation: p.rotation0 + p.spin * local,
    scaleX: Math.cos(p.flipPhase + p.flipSpeed * local),
    alpha: Math.min(1, local * 12) * fade,
  };
}
