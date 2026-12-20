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
import {
  nextShiroBarkCount,
  nextShiroBarkDelay,
  SHIRO_SINGLE_BARK_MS,
  SHIRO_IDLE_BARK_MS,
  SHIRO_PERFORMANCE_MS,
  SHIRO_STILL_MS,
} from './shiro-motion';
import { backdropCoveredNow, useBackdropCovered } from './backdrop-covered';
import { useBackdropReducedMotion } from './backdrop-still';

/** `time` is the backdrop's clock: the idle loop, barks and tap performances
 *  all follow it, so they pause and redraw with the rest of the scene. */
export function useShiroMotion(preview: boolean, time: SharedValue<number>) {
  const reducedMotion = useBackdropReducedMotion();
  const covered = useBackdropCovered();
  const barkRamp = useClockRamp(time);
  const performanceRamp = useClockRamp(time);
  // Reduce Motion's greeting: a still expression instead of the performance.
  const stillGreeting = useSharedValue(false);
  const barkCount = useSharedValue(1);
  const interaction = usePetInteraction();
  const register = interaction?.register;
  const setBusy = interaction?.setBusy;

  useFocusEffect(
    useCallback(() => {
      let busy = false;
      let active = false;
      let generation = 0;
      let unregister: (() => void) | undefined;
      let stillTimer: ReturnType<typeof setTimeout> | undefined;
      let barkTimer: ReturnType<typeof setTimeout> | undefined;
      const stop = () => {
        active = false;
        generation += 1;
        busy = false;
        clearTimeout(stillTimer);
        clearTimeout(barkTimer);
        barkRamp.clear();
        performanceRamp.clear();
        stillGreeting.value = false;
        if (unregister) {
          unregister();
          setBusy?.(false);
          unregister = undefined;
        }
      };
      const scheduleBark = () => {
        if (!active || busy || reducedMotion) return;
        clearTimeout(barkTimer);
        const currentGeneration = generation;
        barkTimer = setTimeout(() => {
          if (!active || busy || generation !== currentGeneration) return;
          const count = nextShiroBarkCount();
          barkCount.value = count;
          const duration = count === 1 ? SHIRO_SINGLE_BARK_MS : SHIRO_IDLE_BARK_MS;
          barkRamp.run(duration / 1000, () => {
            if (!active || busy || generation !== currentGeneration) return;
            barkRamp.clear();
            scheduleBark();
          });
        }, nextShiroBarkDelay());
      };
      const play = () => {
        if (!active || busy) return;
        busy = true; // Synchronous guard also catches taps before React rerenders.
        setBusy?.(true);
        const currentGeneration = ++generation;
        clearTimeout(barkTimer);
        barkRamp.clear();
        const finish = () => {
          if (!active || currentGeneration !== generation) return;
          performanceRamp.clear();
          stillGreeting.value = false;
          busy = false;
          setBusy?.(false);
          scheduleBark();
        };
        if (reducedMotion) {
          stillGreeting.value = true;
          stillTimer = setTimeout(finish, SHIRO_STILL_MS);
        } else {
          performanceRamp.run(SHIRO_PERFORMANCE_MS / 1000, finish);
        }
      };
      const start = () => {
        stop();
        if (preview) return;
        active = true;
        if (!reducedMotion) scheduleBark();
        unregister = register?.(play);
      };
      // Sheets, dialogs and the lock cover pause it like leaving the screen.
      const shown = (state: string | null | undefined) =>
        state === 'active' && !covered && !backdropCoveredNow();
      if (shown(AppState.currentState)) start();
      const subscription = AppState.addEventListener('change', (state) => {
        if (shown(state)) start();
        else stop();
      });
      return () => {
        subscription.remove();
        stop();
      };
    }, [
      preview,
      reducedMotion,
      covered,
      barkRamp,
      barkCount,
      performanceRamp,
      stillGreeting,
      register,
      setBusy,
    ]),
  );

  // 31.2s contains exactly 26 tail cycles: no seam.
  const still = preview || reducedMotion;
  const idle = useDerivedValue(() => (still ? 0 : time.value % 31.2));
  // -1 is the still greeting; otherwise seconds into the 4 s performance.
  // Only the shared value goes into the worklet, not the ramp's JS callbacks.
  const performanceSeconds = performanceRamp.value;
  const performance = useDerivedValue(() =>
    stillGreeting.value ? -1 : performanceSeconds.value,
  );
  return { idle, performance, bark: barkRamp.value, barkCount };
}
