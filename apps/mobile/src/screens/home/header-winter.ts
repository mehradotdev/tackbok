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
 * again after the app has been in the background, but not each time Home
 * regains focus (back from the editor or Settings, say).
 */
export function createSnowCue() {
  let armed = true;
  return {
    /** The app went to the background: snow again when it comes back. */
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
