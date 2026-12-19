import { AppState } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useExternalAuthentication } from '~/lib/externalAuthentication';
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
 * How long the app must be away before it snows again on return. Shorter trips
 * (a share sheet, a file picker, a permission dialog) also send Android to the
 * background, often with a sheet still open over Home.
 */
export const SNOW_AWAY_MS = 30_000;

/**
 * When the header snow starts: the first time Home shows after launch, and
 * again after the app has been away for `SNOW_AWAY_MS`, but not each time Home
 * regains focus (back from the editor or Settings, say).
 */
export function createSnowCue(now: () => number = () => Date.now()) {
  let armed = true;
  let leftAt: number | null = null;
  // Measured at the return, whichever of `returned` and `take` runs first.
  const settle = () => {
    if (leftAt === null) return;
    if (now() - leftAt >= SNOW_AWAY_MS) armed = true;
    leftAt = null;
  };
  return {
    /** The app went to the background; `external` while a sign-in or purchase has it. */
    left(external: boolean) {
      if (external) leftAt = null;
      else leftAt ??= now();
    },
    /** The app is active again. */
    returned: settle,
    /** Whether to start the snow now; true at most once per arming. */
    take() {
      settle();
      const start = armed;
      armed = false;
      return start;
    },
  };
}

export const snowCue = createSnowCue();

// Listened to here rather than in the header, so a trip away still counts while
// the header snow isn't mounted (in search mode, say).
AppState.addEventListener('change', (state) => {
  if (state === 'background') snowCue.left(useExternalAuthentication.getState().active);
  else if (state === 'active') snowCue.returned();
});
