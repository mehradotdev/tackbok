import { groupThemes } from '~/lib/theme/newThemes';
import type { ThemeConfig, ThemeId } from '~/lib/theme/themes';

/**
 * The welcome screen's theme dial: the circles sit on the top of a large wheel
 * and the theme at the top centre is the one on screen. It has a first and a
 * last theme (no wrap-around); autoplay steps forward once every STEP_MS.
 */
export const DIAL = {
  /** Autoplay rests this long on each theme (the ring fills meanwhile). */
  stepMs: 4000,
  /** Distance between neighbouring circle centres, along the arc. */
  slotArc: 74,
  /** Circle diameter at 0, 1, 2, 3 and 4 slots from the centre. */
  sizes: [64, 46, 38, 32, 28],
  /** Circles further than this many slots from the centre are hidden. */
  reach: 3.6,
  /** How far a fling carries, in seconds of its release velocity. */
  flingCarry: 0.18,
} as const;

/** Wheel radius: about the screen width on phones, flatter on tablets. */
export function dialRadius(width: number) {
  return Math.min(560, Math.max(300, width * 0.9));
}

/**
 * Dial order: Light and Dark, then the themes new in this release (the
 * season's festive themes first, as in the theme picker), then the rest in
 * registry order.
 */
export function dialThemeIds(
  themes: readonly ThemeConfig[],
  appVersion: string | null,
  options: { date?: Date; festive?: boolean } = {},
): ThemeId[] {
  const lead: ThemeId[] = ['light', 'dark'];
  const rest = themes.filter((theme) => !lead.includes(theme.id));
  const { newThemes, otherThemes } = groupThemes(rest, appVersion, options);
  return [...lead, ...newThemes.map((t) => t.id), ...otherThemes.map((t) => t.id)];
}

/** The theme autoplay moves to next: forward, back to the first after the last. */
export function nextAutoplayIndex(index: number, count: number) {
  return index + 1 < count ? index + 1 : 0;
}

/**
 * Where a circle sits `distance` slots from the centre (negative = before it),
 * relative to the centre circle's middle. `direction` is -1 in RTL, where the
 * next theme waits on the left.
 */
export function slotLayout(distance: number, radius: number, direction: 1 | -1) {
  'worklet';
  const angle = (distance * DIAL.slotArc) / radius;
  const away = Math.abs(distance);
  const i = Math.min(Math.floor(away), DIAL.sizes.length - 2);
  const f = Math.min(1, away - i);
  const size = DIAL.sizes[i]! + (DIAL.sizes[i + 1]! - DIAL.sizes[i]!) * f;
  const opacity =
    away <= 1 ? 1 : away >= DIAL.reach ? 0 : 1 - ((away - 1) / (DIAL.reach - 1)) ** 1.5;
  return {
    x: radius * Math.sin(angle) * direction,
    y: radius * (1 - Math.cos(angle)),
    size,
    opacity,
  };
}

/** Dragging past either end gives way less and less (at most 0.6 of a slot). */
export function rubberBand(pos: number, count: number) {
  'worklet';
  const last = count - 1;
  const ease = (over: number) => 0.6 * (1 - 1 / (1 + over * 0.8));
  if (pos < 0) return -ease(-pos);
  if (pos > last) return last + ease(pos - last);
  return pos;
}

/** The theme a released fling settles on: carried by its velocity (slots/s). */
export function releaseTarget(pos: number, velocity: number, count: number) {
  'worklet';
  const carried = Math.round(pos + velocity * DIAL.flingCarry);
  return Math.min(count - 1, Math.max(0, carried));
}

/** How far off a circle's edge a tap still counts, in points. */
const TAP_SLOP = 12;

/**
 * The slot under a tap `dx`, `dy` points from the centre circle's middle, or
 * -1 when the tap is above or below the circles (the arc's empty corners).
 */
export function tappedSlot(
  pos: number,
  dx: number,
  dy: number,
  radius: number,
  direction: 1 | -1,
  count: number,
) {
  'worklet';
  const ratio = Math.min(1, Math.max(-1, (dx * direction) / radius));
  const distance = (Math.asin(ratio) * radius) / DIAL.slotArc;
  const slot = Math.min(count - 1, Math.max(0, Math.round(pos + distance)));
  const circle = slotLayout(slot - pos, radius, direction);
  return Math.abs(dy - circle.y) <= circle.size / 2 + TAP_SLOP ? slot : -1;
}
