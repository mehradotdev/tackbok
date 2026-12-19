export interface FrameStep {
  /** Seconds to move the clock forward this frame; 0 skips the frame. */
  advance: number;
  /** Frame time carried into the next frame. */
  pending: number;
}

/**
 * Turns display frames into clock steps of about `1 / fps` seconds, so an
 * animation that only redraws when its clock moves runs at `fps` or less.
 * A step is taken once the pending time is within a quarter of a frame of the
 * target. That absorbs frame-time jitter, so 30 fps keeps an even cadence at
 * 60, 90 and 120 Hz (every 2nd, 3rd and 4th frame), while displays between
 * the target and twice it (40 or 45 Hz, say) step every other frame rather
 * than every frame. With `fps` null every frame advances.
 */
export function cappedFrameStep(
  pending: number,
  frameSeconds: number,
  fps: number | null,
): FrameStep {
  'worklet';
  if (fps === null) return { advance: frameSeconds, pending: 0 };
  const total = pending + frameSeconds;
  if (total + frameSeconds / 4 < 1 / fps) return { advance: 0, pending: total };
  return { advance: total, pending: 0 };
}
