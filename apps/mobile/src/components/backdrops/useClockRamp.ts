import { useCallback, useMemo, useRef } from 'react';
import {
  useAnimatedReaction,
  useDerivedValue,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

/**
 * Seconds elapsed on the backdrop clock since `run`, held at `length` once
 * reached. It is the same linear ramp as `withTiming(length, { duration,
 * easing: linear })`, but it steps with the (capped) clock, so a pet's bark or
 * tap performance doesn't redraw the canvas at the display rate. `onEnd` runs
 * on the JS thread once the ramp reaches its length; `clear` drops it.
 */
export function useClockRamp(time: SharedValue<number>) {
  // Clock time when the ramp started; negative while idle.
  const start = useSharedValue(-1);
  const length = useSharedValue(0);
  // Numbers each run, so an end that arrives after a newer run is ignored.
  const ticket = useSharedValue(0);
  const current = useRef({ ticket: 0, onEnd: undefined as (() => void) | undefined });
  const value = useDerivedValue(() =>
    start.value < 0 ? 0 : Math.min(length.value, Math.max(0, time.value - start.value)),
  );
  const ended = useCallback((endedTicket: number) => {
    const run = current.current;
    if (endedTicket !== run.ticket || !run.onEnd) return;
    const callback = run.onEnd;
    run.onEnd = undefined;
    callback();
  }, []);
  useAnimatedReaction(
    () => start.value >= 0 && time.value - start.value >= length.value,
    (done, previous) => {
      if (done && !previous) scheduleOnRN(ended, ticket.value);
    },
  );
  const run = useCallback(
    (seconds: number, onEnd: () => void) => {
      const next = current.current.ticket + 1;
      current.current = { ticket: next, onEnd };
      scheduleOnUI(() => {
        'worklet';
        ticket.value = next;
        length.value = seconds;
        start.value = time.value;
      });
    },
    [length, start, ticket, time],
  );
  const clear = useCallback(() => {
    current.current = { ticket: current.current.ticket + 1, onEnd: undefined };
    start.value = -1;
  }, [start]);
  // Stable across renders: the pet hooks list it in their focus effect's deps,
  // and a new object would rerun the effect and stop the ramp it just started.
  return useMemo(() => ({ value, run, clear }), [value, run, clear]);
}
