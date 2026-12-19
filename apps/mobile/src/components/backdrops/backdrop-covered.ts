import { useAppLockStore } from '~/lib/appLock';
import { useBackdropCoverStore } from '~/lib/backdropCover';
import { useSettingsStore } from '~/lib/settings';

const lockCovers = (enabled: boolean, isLocked: boolean | null) =>
  enabled && isLocked !== false;

/** True while a sheet, dialog, modal or the app-lock cover hides the backdrop. */
export function useBackdropCovered() {
  const covered = useBackdropCoverStore((s) => s.covers.length > 0);
  const lockEnabled = useSettingsStore((s) => s.biometricUnlockEnabled);
  const isLocked = useAppLockStore((s) => s.isLocked);
  return covered || lockCovers(lockEnabled, isLocked);
}

/** The same, read now: the lock can engage within the AppState change that
 *  starts an animation, before the components re-render. */
export function backdropCoveredNow() {
  return (
    useBackdropCoverStore.getState().covers.length > 0 ||
    lockCovers(
      useSettingsStore.getState().biometricUnlockEnabled,
      useAppLockStore.getState().isLocked,
    )
  );
}
