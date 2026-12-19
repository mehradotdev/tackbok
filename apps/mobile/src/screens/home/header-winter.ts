import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useShowsTitleHat } from './TitleHat';

/**
 * The Home header's winter touches, in the winter holidays with Festive
 * touches on: a static snow ledge, and a short snowfall unless Reduce Motion
 * is on.
 */
export function useHeaderWinter() {
  const winter = useShowsTitleHat();
  const reducedMotion = useReducedMotion();
  return { ledge: winter, snow: winter && !reducedMotion };
}

/**
 * When the header snow starts: the first time Home shows after launch, and
 * again each time Home comes back, from another screen or from the background
 * (see `useSnowOnReturn`).
 */
export function createSnowCue() {
  let armed = true;
  return {
    /** Snow the next time Home shows. */
    arm() {
      armed = true;
    },
    /** Whether to start the snow now; true at most once per arming. */
    take() {
      const start = armed;
      armed = false;
      return start;
    },
  };
}

export const snowCue = createSnowCue();

/**
 * Snows again each time Home comes back: arms the cue when Home loses focus to
 * another screen (the editor, an entry, Settings) and whenever the app stops
 * being active. That includes iOS system sheets that only make the app
 * inactive (permission dialogs, sign-in prompts, purchase sheets, Control
 * Center), as well as every trip to the background. Call it from the Home
 * screen, which stays mounted while the header snow comes and goes (in search
 * mode, say).
 */
export function useSnowOnReturn(focused: boolean) {
  useEffect(() => {
    if (!focused) snowCue.arm();
  }, [focused]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') snowCue.arm();
    });
    return () => subscription.remove();
  }, []);
}
