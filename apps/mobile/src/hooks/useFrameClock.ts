import { useCallback } from 'react';
import {
  useFrameCallback,
  useSharedValue,
  type FrameInfo,
  type SharedValue,
} from 'react-native-reanimated';
import { cappedFrameStep } from '~/lib/frame-rate';

/** Longest frame gap counted, so a stall doesn't make the animation jump. */
const MAX_FRAME_MS = 50;

/**
 * A UI-thread clock in seconds for frame-driven animations. It only ticks
 * while running (start it from a focus or AppState effect), and with `fps` it
 * moves in steps of about `1 / fps` seconds, so anything derived from `time`
 * redraws at that rate rather than at the display's refresh rate. With
 * `wrapSeconds` the clock wraps to 0 there, which keeps float precision for
 * shaders on a screen left open for hours.
 */
export function useFrameClock(
  fps: number | null = null,
  wrapSeconds?: number,
  /** A time base shared by several clocks: each starts from it when it starts
   *  running and writes back to it on every tick. Only one runs at a time (a
   *  scene pauses when its screen loses focus), so a pushed screen's scene
   *  carries on from the moment Home's showed. */
  shared?: SharedValue<number>,
) {
  const time = useSharedValue(0);
  const pending = useSharedValue(0);
  const running = useSharedValue(false);
  const frame = useFrameCallback(
    useCallback(
      ({ timeSincePreviousFrame }: FrameInfo) => {
        'worklet';
        if (!running.value) return;
        const seconds = Math.min(timeSincePreviousFrame ?? 0, MAX_FRAME_MS) / 1000;
        const step = cappedFrameStep(pending.value, seconds, fps);
        pending.value = step.pending;
        if (step.advance <= 0) return;
        const next = time.value + step.advance;
        time.value = wrapSeconds === undefined ? next : next % wrapSeconds;
        if (shared) shared.value = time.value;
      },
      [fps, wrapSeconds, pending, running, time, shared],
    ),
    false,
  );
  const setRunning = useCallback(
    (on: boolean) => {
      if (on && shared) time.value = shared.value;
      running.value = on;
      pending.value = 0;
      frame.setActive(on);
    },
    [frame, pending, running, shared, time],
  );
  /** Back to time 0. Leaves `shared` alone: a still or Reduce Motion scene
   *  mustn't rewind the others, so a restarted clock carries on from it. */
  const reset = useCallback(() => {
    time.value = 0;
    pending.value = 0;
  }, [pending, time]);
  return { time, setRunning, reset };
}
