import { useSettingsStore } from '~/lib/settings';
import type { StoreUpdatePrompt } from '~/lib/storeUpdate';
import { useStoreUpdateStore } from '~/lib/storeUpdateState';

/**
 * "New" markers (#170) that help everyone, new or updating, find features they
 * have not tried yet. Each feature marks every surface on its path, from the
 * header avatar down to its own row. Opening a surface clears that surface's
 * marker; using the feature (opening its picker or screen) clears all of them.
 * Onboarding's theme and icon steps don't count, so new installs find Settings.
 * Keep the list short (2–4 at a time) so the markers stay meaningful.
 */

/** Places a "New" marker can show. */
export type NewDotSurface =
  | 'profileMenu'
  | 'appearance'
  | 'settings'
  | 'themeRow'
  | 'appIconRow'
  | 'cloudBackupRow';

export type NewFeatureId = 'themes' | 'appIcon' | 'cloudBackup' | 'storeUpdate';

export type NewFeature = {
  id: NewFeatureId;
  /** Bump it to announce the feature again to people who already used it. */
  version: string;
  surfaces: readonly NewDotSurface[];
};

export const NEW_FEATURES: readonly NewFeature[] = [
  { id: 'themes', version: '2.0.0', surfaces: ['profileMenu', 'appearance', 'themeRow'] },
  {
    id: 'appIcon',
    version: '2.0.0',
    surfaces: ['profileMenu', 'appearance', 'appIconRow'],
  },
  {
    id: 'cloudBackup',
    version: '2.0.0',
    surfaces: ['profileMenu', 'settings', 'cloudBackupRow'],
  },
];

/**
 * A newer store version is announced like a feature, by its version: opening
 * the profile menu clears the avatar dot until the next store version, while
 * the menu's update card stays for as long as the update is available.
 */
export function withStoreUpdate(
  available: StoreUpdatePrompt | null,
  features: readonly NewFeature[] = NEW_FEATURES,
): readonly NewFeature[] {
  if (!available) return features;
  return [
    ...features,
    { id: 'storeUpdate', version: available.latest, surfaces: ['profileMenu'] },
  ];
}

const currentFeatures = () => withStoreUpdate(useStoreUpdateStore.getState().available);

const dotKey = (surface: NewDotSurface, feature: NewFeature) =>
  `${surface}:${feature.id}@${feature.version}`;

/** The marker keys `surface` would show now (empty when it shows none). */
export function newDotKeys(
  surface: NewDotSurface,
  seen: readonly string[],
  features: readonly NewFeature[] = NEW_FEATURES,
): string[] {
  return features
    .filter((feature) => feature.surfaces.includes(surface))
    .map((feature) => dotKey(surface, feature))
    .filter((key) => !seen.includes(key));
}

/** Every marker key of a feature, for when the user has used it. */
export function featureDotKeys(
  id: NewFeatureId,
  features: readonly NewFeature[] = NEW_FEATURES,
): string[] {
  return features
    .filter((feature) => feature.id === id)
    .flatMap((feature) => feature.surfaces.map((surface) => dotKey(surface, feature)));
}

/** Whether `surface` shows a "New" marker. */
export function useNewDot(surface: NewDotSurface): boolean {
  const available = useStoreUpdateStore((s) => s.available);
  return useSettingsStore(
    (s) =>
      newDotKeys(surface, s.newFeatureDotsSeen, withStoreUpdate(available)).length > 0,
  );
}

/** Clears `surface`'s marker; call when the user opens it. */
export function markNewDotSeen(surface: NewDotSurface): void {
  const { newFeatureDotsSeen, markNewFeatureDotsSeen } = useSettingsStore.getState();
  const keys = newDotKeys(surface, newFeatureDotsSeen, currentFeatures());
  if (keys.length) markNewFeatureDotsSeen(keys);
}

/** Clears every marker of a feature; call when the user has used it. */
export function markFeatureUsed(id: NewFeatureId): void {
  useSettingsStore.getState().markNewFeatureDotsSeen(featureDotKeys(id));
}

/**
 * Clears a feature's markers for someone who used it before it had any, such as
 * a cloud backup set up in 1.x. Does nothing once an earlier version of the
 * feature has been recorded, so bumping its version still announces it.
 */
export function markFeatureFound(id: NewFeatureId): void {
  const { newFeatureDotsSeen } = useSettingsStore.getState();
  if (wasAnnouncedBefore(id, newFeatureDotsSeen)) return;
  markFeatureUsed(id);
}

/** Whether `seen` holds a marker of an older version of the feature. */
export function wasAnnouncedBefore(
  id: NewFeatureId,
  seen: readonly string[],
  features: readonly NewFeature[] = NEW_FEATURES,
): boolean {
  const version = features.find((feature) => feature.id === id)?.version;
  return seen.some((key) => key.includes(`:${id}@`) && !key.endsWith(`@${version}`));
}
