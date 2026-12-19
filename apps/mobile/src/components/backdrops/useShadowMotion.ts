import { useCallback } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  cancelAnimation,
  Easing,
  useDerivedValue,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { usePetInteraction } from './PetInteraction';
import { backdropCoveredNow, useBackdropCovered } from './backdrop-covered';
import { useBackdropReducedMotion } from './backdrop-still';

/** `time` is the backdrop's clock: the idle loop follows it, so it pauses and
 *  redraws with the rest of the scene. */
export function useShadowMotion(preview: boolean, time: SharedValue<number>) {
  const reduced = useBackdropReducedMotion();
  const covered = useBackdropCovered();
  const performance = useSharedValue(0);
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
        cancelAnimation(performance);
        performance.value = 0;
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
          performance.value = 0;
          busy = false;
          setBusy?.(false);
        };
        if (reduced) {
          performance.value = -1;
          timer = setTimeout(finish, 1800);
        } else {
          performance.value = 0;
          performance.value = withTiming(
            4,
            { duration: 4000, easing: Easing.linear },
            (done) => {
              if (done) scheduleOnRN(finish);
            },
          );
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
    }, [preview, reduced, covered, performance, variant, register, setBusy]),
  );
  const still = preview || reduced;
  const idle = useDerivedValue(() => (still ? 0 : time.value % 24));
  return { idle, performance, variant };
}
