import {
  getDragMonthStep,
  getSwipeDragOffset,
  resolveSwipeMonthStep,
  RUBBER_BAND_MAX,
  SWIPE_COMMIT_DISTANCE,
  SWIPE_COMMIT_VELOCITY,
  SWIPE_MIN_FLICK_DISTANCE,
} from './datepicker-swipe';

const open = { canGoBack: true, canGoForward: true };
const ltr = { isRTL: false, ...open };
const rtl = { isRTL: true, ...open };

describe('getDragMonthStep', () => {
  it('maps swipe left to next and swipe right to previous in LTR', () => {
    expect(getDragMonthStep(-80, false)).toBe(1);
    expect(getDragMonthStep(80, false)).toBe(-1);
  });

  it('mirrors the directions in RTL', () => {
    expect(getDragMonthStep(80, true)).toBe(1);
    expect(getDragMonthStep(-80, true)).toBe(-1);
  });

  it('stays put without movement', () => {
    expect(getDragMonthStep(0, false)).toBe(0);
    expect(getDragMonthStep(0, true)).toBe(0);
  });
});

describe('resolveSwipeMonthStep', () => {
  const far = SWIPE_COMMIT_DISTANCE + 1;

  it('changes month after a long enough drag', () => {
    expect(resolveSwipeMonthStep(-far, 0, ltr)).toBe(1);
    expect(resolveSwipeMonthStep(far, 0, ltr)).toBe(-1);
    expect(resolveSwipeMonthStep(far, 0, rtl)).toBe(1);
    expect(resolveSwipeMonthStep(-far, 0, rtl)).toBe(-1);
  });

  it('snaps back after a short slow drag', () => {
    expect(resolveSwipeMonthStep(-(SWIPE_COMMIT_DISTANCE - 1), 0, ltr)).toBe(0);
  });

  it('accepts a short fast flick in the drag direction', () => {
    const short = SWIPE_MIN_FLICK_DISTANCE + 1;
    expect(resolveSwipeMonthStep(-short, -SWIPE_COMMIT_VELOCITY, ltr)).toBe(1);
    expect(resolveSwipeMonthStep(short, SWIPE_COMMIT_VELOCITY, rtl)).toBe(1);
  });

  it('ignores a flick that reverses or barely moves', () => {
    expect(resolveSwipeMonthStep(-20, SWIPE_COMMIT_VELOCITY, ltr)).toBe(0);
    expect(resolveSwipeMonthStep(-(SWIPE_MIN_FLICK_DISTANCE - 1), -5000, ltr)).toBe(0);
  });

  it('respects the max limit in both directions', () => {
    const atMax = { canGoBack: true, canGoForward: false };
    expect(resolveSwipeMonthStep(-far, 0, { isRTL: false, ...atMax })).toBe(0);
    expect(resolveSwipeMonthStep(far, 0, { isRTL: false, ...atMax })).toBe(-1);
    expect(resolveSwipeMonthStep(far, 0, { isRTL: true, ...atMax })).toBe(0);
    expect(resolveSwipeMonthStep(-far, 0, { isRTL: true, ...atMax })).toBe(-1);
  });

  it('respects the min limit in both directions', () => {
    const atMin = { canGoBack: false, canGoForward: true };
    expect(resolveSwipeMonthStep(far, 0, { isRTL: false, ...atMin })).toBe(0);
    expect(resolveSwipeMonthStep(-far, 0, { isRTL: false, ...atMin })).toBe(1);
    expect(resolveSwipeMonthStep(-far, 0, { isRTL: true, ...atMin })).toBe(0);
    expect(resolveSwipeMonthStep(far, 0, { isRTL: true, ...atMin })).toBe(1);
  });
});

describe('getSwipeDragOffset', () => {
  it('follows the finger when the month can change', () => {
    expect(getSwipeDragOffset(-70, ltr)).toBe(-70);
    expect(getSwipeDragOffset(70, rtl)).toBe(70);
  });

  it('stretches only a little toward a blocked month', () => {
    const atMax = { canGoBack: true, canGoForward: false };
    expect(getSwipeDragOffset(-50, { isRTL: false, ...atMax })).toBe(-10);
    expect(getSwipeDragOffset(-500, { isRTL: false, ...atMax })).toBe(-RUBBER_BAND_MAX);
    expect(getSwipeDragOffset(500, { isRTL: true, ...atMax })).toBe(RUBBER_BAND_MAX);
    // The open direction still follows the finger.
    expect(getSwipeDragOffset(60, { isRTL: false, ...atMax })).toBe(60);
  });
});
