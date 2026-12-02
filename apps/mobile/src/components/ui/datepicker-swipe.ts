/**
 * Direction and limit logic for swiping between months in the DatePicker.
 * Plain worklets, so the pan gesture can call them on the UI thread.
 */

/** -1 = previous month, 1 = next month, 0 = stay. */
export type MonthStep = -1 | 0 | 1;

export interface MonthSwipeLimits {
  isRTL: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
}

/** Drag distance (px) that changes the month on release. */
export const SWIPE_COMMIT_DISTANCE = 50;
/** Release speed (px/s) that changes the month after a short flick. */
export const SWIPE_COMMIT_VELOCITY = 600;
/**
 * A flick must still travel this far (px), so a fast tap never counts. Keep it
 * above the pan's 15 px activation offset in datepicker.tsx.
 */
export const SWIPE_MIN_FLICK_DISTANCE = 20;
/** How far (px) a drag past a min/max limit may stretch the grid. */
export const RUBBER_BAND_MAX = 24;

/**
 * The month a horizontal drag points at. Swiping left shows the next month,
 * as in a book; RTL layouts mirror this, matching the flipped arrow buttons.
 */
export function getDragMonthStep(translationX: number, isRTL: boolean): MonthStep {
  'worklet';
  if (translationX === 0) return 0;
  const towardNext = isRTL ? translationX > 0 : translationX < 0;
  return towardNext ? 1 : -1;
}

function isStepAllowed(step: MonthStep, limits: MonthSwipeLimits): boolean {
  'worklet';
  if (step === 1) return limits.canGoForward;
  if (step === -1) return limits.canGoBack;
  return false;
}

/** The month step to take when the finger lifts, or 0 to snap back. */
export function resolveSwipeMonthStep(
  translationX: number,
  velocityX: number,
  limits: MonthSwipeLimits,
): MonthStep {
  'worklet';
  const step = getDragMonthStep(translationX, limits.isRTL);
  if (!isStepAllowed(step, limits)) return 0;

  const distance = Math.abs(translationX);
  const farEnough = distance >= SWIPE_COMMIT_DISTANCE;
  const flicked =
    distance >= SWIPE_MIN_FLICK_DISTANCE &&
    Math.sign(velocityX) === Math.sign(translationX) &&
    Math.abs(velocityX) >= SWIPE_COMMIT_VELOCITY;
  return farEnough || flicked ? step : 0;
}

/** How far to move the grid while dragging: follow the finger, or stretch a little at a limit. */
export function getSwipeDragOffset(
  translationX: number,
  limits: MonthSwipeLimits,
): number {
  'worklet';
  const step = getDragMonthStep(translationX, limits.isRTL);
  if (step === 0 || isStepAllowed(step, limits)) return translationX;
  return (
    Math.sign(translationX) * Math.min(Math.abs(translationX) * 0.2, RUBBER_BAND_MAX)
  );
}
