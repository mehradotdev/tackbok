import { cappedFrameStep } from './frame-rate';

/** Runs `frames` display frames at `hz` and returns the clock steps taken. */
function steps(hz: number, fps: number | null, frames: number, jitter = 0) {
  const taken: number[] = [];
  let pending = 0;
  for (let i = 0; i < frames; i++) {
    // Alternately early and late frames, as on a real display.
    const frame = (1 / hz) * (1 + (i % 2 ? jitter : -jitter));
    const step = cappedFrameStep(pending, frame, fps);
    pending = step.pending;
    if (step.advance > 0) taken.push(step.advance);
  }
  return taken;
}

describe('cappedFrameStep', () => {
  test.each([
    [60, 2],
    [90, 3],
    [120, 4],
  ])('at %i Hz, steps every %i frames for 30 fps', (hz, every) => {
    const taken = steps(hz, 30, hz);
    expect(taken).toHaveLength(30);
    for (const advance of taken) expect(advance).toBeCloseTo(every / hz);
  });

  test.each([60, 90, 120])('keeps the cadence at %i Hz with uneven frames', (hz) => {
    expect(steps(hz, 30, hz, 0.1)).toHaveLength(30);
  });

  test.each([40, 45, 48, 50, 72, 144])('stays at or under 30 fps at %i Hz', (hz) => {
    const taken = steps(hz, 30, hz * 10);
    expect(taken.length).toBeLessThanOrEqual(300);
    expect(taken.length).toBeGreaterThanOrEqual(200);
  });

  test('keeps all the time it skips', () => {
    const taken = steps(120, 30, 120);
    expect(taken.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });

  test('advances every frame without a cap', () => {
    expect(cappedFrameStep(0, 1 / 120, null)).toEqual({ advance: 1 / 120, pending: 0 });
    expect(steps(120, null, 120)).toHaveLength(120);
  });

  test('never runs faster than the display', () => {
    expect(steps(30, 60, 30)).toHaveLength(30);
  });
});
