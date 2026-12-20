import { useCallback } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  useDerivedValue,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { usePetInteraction } from './PetInteraction';
import { useClockRamp } from './useClockRamp';
import { backdropCoveredNow, useBackdropCovered } from './backdrop-covered';
import { useBackdropReducedMotion } from './backdrop-still';

/** `time` is the backdrop's clock: the idle loop and tap performances follow
 *  it, so they pause and redraw with the rest of the scene. */
export function useShadowMotion(preview: boolean, time: SharedValue<number>) {
  const reduced = useBackdropReducedMotion();
  const covered = useBackdropCovered();
  const performanceRamp = useClockRamp(time);
  // Reduce Motion's greeting: a still expression instead of the performance.
  const stillGreeting = useSharedValue(false);
  const variant = useSharedValue(0);
  const interaction = usePetInteraction();
  const register = interaction?.register;
  const setBusy = interaction?.setBusy;
  useFocusEffect(
    useCallback(() => {
      let active = false;
      let busy = false;
      let generation = 0;
      let unregister: (() => void) | undefined;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const stop = () => {
        active = false;
        busy = false;
        generation++;
        clearTimeout(timer);
        performanceRamp.clear();
        stillGreeting.value = false;
        if (unregister) {
          unregister();
          setBusy?.(false);
          unregister = undefined;
        }
      };
      const play = () => {
        if (!active || busy) return;
        busy = true;
        setBusy?.(true);
        const ticket = ++generation;
        variant.value = Math.random() < 0.5 ? 0 : 1;
        const finish = () => {
          if (!active || ticket !== generation) return;
          performanceRamp.clear();
          stillGreeting.value = false;
          busy = false;
          setBusy?.(false);
        };
        if (reduced) {
          stillGreeting.value = true;
          timer = setTimeout(finish, 1800);
        } else {
          performanceRamp.run(4, finish);
        }
      };
      const start = () => {
        stop();
        if (preview) return;
        active = true;
        unregister = register?.(play);
      };
      // Sheets, dialogs and the lock cover pause it like leaving the screen.
      const shown = (state: string | null | undefined) =>
        state === 'active' && !covered && !backdropCoveredNow();
      if (shown(AppState.currentState)) start();
      const subscription = AppState.addEventListener('change', (state) =>
        shown(state) ? start() : stop(),
      );
      return () => {
        subscription.remove();
        stop();
      };
    }, [
      preview,
      reduced,
      covered,
      performanceRamp,
      stillGreeting,
      variant,
      register,
      setBusy,
    ]),
  );
  const still = preview || reduced;
  const idle = useDerivedValue(() => (still ? 0 : time.value % 24));
  // -1 is the still greeting; otherwise seconds into the 4 s performance.
  // Only the shared value goes into the worklet, not the ramp's JS callbacks.
  const performanceSeconds = performanceRamp.value;
  const performance = useDerivedValue(() =>
    stillGreeting.value ? -1 : performanceSeconds.value,
  );
  return { idle, performance, variant };
}
