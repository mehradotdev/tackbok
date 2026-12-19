import { createContext, useContext } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

/**
 * Set by `ThemeBackdrop still`: secondary screens show the backdrop the way
 * Reduce Motion does, without its clocks. On Android every animated backdrop
 * frame redraws the whole window (#359).
 */
export const BackdropStillContext = createContext(false);

/** Reduce Motion, or a screen that shows its backdrop still. */
export function useBackdropReducedMotion() {
  const reducedMotion = useReducedMotion();
  const still = useContext(BackdropStillContext);
  return reducedMotion || still;
}
