import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Easing,
  ReduceMotion,
  cancelAnimation,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

/**
 * The single clock (ms) that drives the welcome show. It runs once, from 0 to
 * `total`, after `ready`. Reduce Motion starts it at the end, so the screen
 * shows the settled frame straight away. `finish` jumps to the end (a tap, or
 * a theme picked mid-show).
 */
export function useShowClock(total: number, ready: boolean) {
  const reduceMotion = useReducedMotion();
  const clock = useSharedValue(reduceMotion ? total : 0);
  const [settled, setSettled] = useState(reduceMotion);
  const started = useRef(false);

  useEffect(() => {
    if (!ready || started.current || reduceMotion) return;
    started.current = true;
    clock.set(
      withTiming(
        total,
        // The show handles Reduce Motion itself, above.
        { duration: total, easing: Easing.linear, reduceMotion: ReduceMotion.Never },
        (finished) => {
          if (finished) scheduleOnRN(setSettled, true);
        },
      ),
    );
  }, [ready, reduceMotion, total, clock]);

  const finish = useCallback(() => {
    started.current = true;
    cancelAnimation(clock);
    clock.set(total);
    setSettled(true);
  }, [clock, total]);

  return { clock, settled, finish };
}
