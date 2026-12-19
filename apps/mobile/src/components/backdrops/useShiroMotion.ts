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

/** `time` is the backdrop's clock: the idle loop follows it, so it pauses and
 *  redraws with the rest of the scene. */
export function useShiroMotion(preview: boolean, time: SharedValue<number>) {
  const reducedMotion = useBackdropReducedMotion();
  const covered = useBackdropCovered();
  const performance = useSharedValue(0);
  const bark = useSharedValue(0);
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
        cancelAnimation(bark);
        cancelAnimation(performance);
        performance.value = 0;
        bark.value = 0;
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
          bark.value = 0;
          barkCount.value = nextShiroBarkCount();
          const duration =
            barkCount.value === 1 ? SHIRO_SINGLE_BARK_MS : SHIRO_IDLE_BARK_MS;
          const finishedBarking = () => {
            if (!active || busy || generation !== currentGeneration) return;
            bark.value = 0;
            scheduleBark();
          };
          bark.value = withTiming(
            duration / 1000,
            {
              duration,
              easing: Easing.linear,
            },
            (finished) => {
              if (finished) scheduleOnRN(finishedBarking);
            },
          );
        }, nextShiroBarkDelay());
      };
      const play = () => {
        if (!active || busy) return;
        busy = true; // Synchronous guard also catches taps before React rerenders.
        setBusy?.(true);
        const currentGeneration = ++generation;
        clearTimeout(barkTimer);
        cancelAnimation(bark);
        bark.value = 0;
        const finish = () => {
          if (!active || currentGeneration !== generation) return;
          performance.value = 0;
          busy = false;
          setBusy?.(false);
          scheduleBark();
        };
        if (reducedMotion) {
          performance.value = -1;
          stillTimer = setTimeout(finish, SHIRO_STILL_MS);
        } else {
          performance.value = 0;
          performance.value = withTiming(
            4,
            {
              duration: SHIRO_PERFORMANCE_MS,
              easing: Easing.linear,
            },
            (finished) => {
              if (finished) scheduleOnRN(finish);
            },
          );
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
      bark,
      barkCount,
      performance,
      register,
      setBusy,
    ]),
  );

  // 31.2s contains exactly 26 tail cycles: no seam.
  const still = preview || reducedMotion;
  const idle = useDerivedValue(() => (still ? 0 : time.value % 31.2));
  return { idle, performance, bark, barkCount };
}
