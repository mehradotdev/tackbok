import { create } from 'zustand';
import type { StoreUpdatePrompt } from '~/lib/storeUpdate';

interface StoreUpdateState {
  /** The newer store version for this build, whatever "Not now" said. */
  available: StoreUpdatePrompt | null;
}

/**
 * The last store check's answer (`findStoreUpdate`), for the quiet places that
 * show it for as long as it holds: the profile card, the Home avatar dot and the
 * App information row. Kept apart so those can read it without the check's
 * native imports.
 */
export const useStoreUpdateStore = create<StoreUpdateState>(() => ({ available: null }));
