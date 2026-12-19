import { create } from 'zustand';
import { kvStorage as AsyncStorage } from '~/lib/kvStorage';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Appearance } from 'react-native';
import { Uniwind } from 'uniwind';
import { FirstDay, type FirstDayOfWeek } from '~/types';
import { normalizeAppLockDelay, type AppLockDelaySeconds } from '~/lib/appLockSession';
import { DEFAULT_THEME_ID, getThemeConfig } from '~/lib/theme';
import {
  applyTitleFont,
  DEFAULT_BODY_FONT_SIZE,
  DEFAULT_TITLE_FONT_SELECTION,
  normalizeBodyFontSize,
  normalizeTitleFontSelection,
  type BodyFontSize,
  type TitleFontSelection,
} from '~/lib/theme/typography';
import {
  DEFAULT_JOURNAL_FOCUS_AREAS,
  type BuiltInJournalPromptCategoryId,
  type JournalPromptsMode,
} from '~/lib/journalPrompts';
import type { Achievement } from '~/lib/achievements';
import type { FestiveSwitch } from '~/lib/seasonal/festivePrompt';

/** The profile menu's "What's new" card (whatsNew.ts). */
export interface WhatsNewCard {
  version: string;
  /** When it appeared: the first launch after the update, in ms. */
  since: number;
}
import {
  runInCloudSyncTransaction,
  updateProfileInTransaction,
} from '~/lib/cloudSync/storage/repositories';

// Capture this before the app primes Uniwind with its temporary pre-hydration
// theme. Uniwind can override React Native's reported color scheme when a fixed
// theme is selected.
const INITIAL_DEVICE_THEME_ID = Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';

export interface CloudRestoreMarker {
  vaultId: string;
  startedAt: number;
  /**
   * When a sync pass for this backup first finished applying the journal. Pause,
   * resume and reconnect change the backup's status, so only this proves the
   * journal arrived.
   */
  journalRestoredAt?: number;
}

interface SettingsState {
  // Notifications
  dailyReminderEnabled: boolean;
  reminderTime: string; // HH:MM format, e.g., "09:00"

  // Profile
  profileName: string | null;
  profileImageUri: string | null;
  /** Keeps the legacy AsyncStorage profile copy until SQLite migration commits. */
  legacyProfileMigrationComplete: boolean;

  // Appearance
  theme: string;
  timelineEntryLength: number; // 1-50, default 10
  dateIncludesDayOfWeek: boolean;
  firstDayOfWeek: FirstDayOfWeek;
  showTimelineBorders: boolean;
  /** Seasonal greetings, decorations and theme/icon suggestions (lib/seasonal). */
  festiveTouchesEnabled: boolean;

  // Typography
  titleFont: TitleFontSelection;
  bodyFontSize: BodyFontSize;

  // Security
  biometricUnlockEnabled: boolean;
  appLockDelaySeconds: AppLockDelaySeconds;

  // Cloud backup display/transfer preference. Connection state is authoritative in SQLite.
  cloudSyncWifiOnlyMedia: boolean;
  /**
   * The cloud backup this device started restoring. It drives the Home restore
   * card until the restore is seen to finish; the backup itself stays in SQLite.
   */
  cloudRestore: CloudRestoreMarker | null;
  /**
   * New photos and voice notes the latest sync pass left out of this backup
   * until Wi-Fi. Kept across launches: once text is backed up, nothing else
   * on this device records that they still wait.
   */
  cloudSyncWaitingUploads: { vaultId: string; count: number } | null;

  // Privacy
  analyticsEnabled: boolean;

  // App updates
  lastUpdateCheckAt: string | null;

  // Journaling
  customWorksheetTemplate: string | null;
  journalFocusAreas: BuiltInJournalPromptCategoryId[];
  journalPromptsMode: JournalPromptsMode;

  // Layout
  /** Equivalent two-button dock top offset in px; taller docks grow upward. null = default. */
  actionDockY: number | null;

  // Onboarding
  hasCompletedOnboarding: boolean;
  /**
   * Onboarding was restarted from Settings and has not finished yet. The welcome
   * screen's theme dial then keeps the saved theme unless the person picks one.
   */
  isReplayingOnboarding: boolean;
  /** note_ids of seeded sample entries; non-empty while the removal banner should show. */
  sampleEntryIds: string[];
  /** Banner hidden without removing the entries — user chose to build over them. */
  sampleEntriesBannerDismissed: boolean;
  hasSeenHomeCoachMarks: boolean;
  /**
   * App version of the last launch, written silently once per launch (see
   * `recordLastSeenAppVersion`). 1.x never stored it, so "What's new" can tell an
   * update (an older or missing version with onboarding done) from a fresh
   * install; read it through `appUpdatedThisLaunch`, not directly.
   */
  lastSeenAppVersion: string | null;
  /**
   * The profile menu's "What's new" card: the version it announces and when it
   * appeared (ms). Set on the first launch after an update, cleared once read or
   * closed (whatsNew.ts).
   */
  whatsNewCard: WhatsNewCard | null;
  /** `surface:feature@version` keys of "New" markers already cleared (newFeatures.ts). */
  newFeatureDotsSeen: string[];

  pendingAchievement: Achievement | null;

  // Seasonal suggestions (per device)
  /** Season key of the last "Feeling festive?" shown. */
  festivePromptSeason: string | null;
  /** The look before "Take a look", for the later switch-back offer. */
  festiveSwitch: FestiveSwitch | null;

  // Hydration status
  _hasHydrated: boolean;

  // Actions
  setDailyReminderEnabled: (enabled: boolean) => void;
  setReminderTime: (time: string) => void;
  setProfileName: (name: string | null) => Promise<void>;
  setProfileImageUri: (uri: string | null) => Promise<void>;
  setTheme: (theme: string) => void;
  setTimelineEntryLength: (length: number) => void;
  setDateIncludesDayOfWeek: (enabled: boolean) => void;
  setFirstDayOfWeek: (day: FirstDayOfWeek) => void;
  setShowTimelineBorders: (enabled: boolean) => void;
  setFestiveTouchesEnabled: (enabled: boolean) => void;
  setTitleFont: (fontId: TitleFontSelection) => void;
  setBodyFontSize: (size: BodyFontSize) => void;
  setBiometricUnlockEnabled: (enabled: boolean) => void;
  setAppLockDelaySeconds: (seconds: AppLockDelaySeconds) => void;
  setCloudSyncWifiOnlyMedia: (enabled: boolean) => void;
  setCloudRestore: (restore: CloudRestoreMarker | null) => void;
  markCloudRestoreJournalRestored: (vaultId: string) => void;
  setAnalyticsEnabled: (enabled: boolean) => void;
  setLastUpdateCheckAt: (checkedAt: string) => void;
  setCustomWorksheetTemplate: (template: string | null) => void;
  resetCustomWorksheetTemplate: () => void;
  resetToDefaults: () => void;
  setJournalFocusAreas: (areas: BuiltInJournalPromptCategoryId[]) => void;
  setJournalPromptsMode: (mode: JournalPromptsMode) => void;
  setActionDockY: (y: number | null) => void;
  setHasCompletedOnboarding: (completed: boolean) => void;
  setIsReplayingOnboarding: (replaying: boolean) => void;
  setSampleEntryIds: (ids: string[]) => void;
  setSampleEntriesBannerDismissed: (dismissed: boolean) => void;
  setHasSeenHomeCoachMarks: (seen: boolean) => void;
  setLastSeenAppVersion: (version: string | null) => void;
  setWhatsNewCard: (card: WhatsNewCard | null) => void;
  markNewFeatureDotsSeen: (keys: string[]) => void;
  setPendingAchievement: (achievement: Achievement | null) => void;
  setFestivePromptSeason: (season: string | null) => void;
  setFestiveSwitch: (festiveSwitch: FestiveSwitch | null) => void;
  setHasHydrated: (hydrated: boolean) => void;
  markLegacyProfileMigrationComplete: () => void;
}

const DEFAULT_SETTINGS_VALUES = {
  dailyReminderEnabled: false,
  reminderTime: '09:00',
  profileName: null,
  profileImageUri: null,
  legacyProfileMigrationComplete: false,
  theme: DEFAULT_THEME_ID,
  timelineEntryLength: 10,
  dateIncludesDayOfWeek: false,
  firstDayOfWeek: FirstDay.MONDAY,
  showTimelineBorders: false,
  festiveTouchesEnabled: true,
  titleFont: DEFAULT_TITLE_FONT_SELECTION,
  bodyFontSize: DEFAULT_BODY_FONT_SIZE,
  biometricUnlockEnabled: false,
  appLockDelaySeconds: 0 as AppLockDelaySeconds,
  cloudSyncWifiOnlyMedia: false,
  cloudRestore: null as CloudRestoreMarker | null,
  cloudSyncWaitingUploads: null as { vaultId: string; count: number } | null,
  analyticsEnabled: false,
  lastUpdateCheckAt: null,
  customWorksheetTemplate: null,
  journalFocusAreas: DEFAULT_JOURNAL_FOCUS_AREAS,
  journalPromptsMode: 'off' as const,
  actionDockY: null,
  hasCompletedOnboarding: false,
  isReplayingOnboarding: false,
  sampleEntryIds: [] as string[],
  sampleEntriesBannerDismissed: false,
  hasSeenHomeCoachMarks: false,
  lastSeenAppVersion: null as string | null,
  whatsNewCard: null as WhatsNewCard | null,
  newFeatureDotsSeen: [] as string[],
  pendingAchievement: null,
  festivePromptSeason: null as string | null,
  festiveSwitch: null as FestiveSwitch | null,
};

/**
 * Changes whenever a profile write starts or reaches the cache. A reload from
 * the database applies only if none happened while it read, so it never puts
 * back a value a concurrent local edit or import replaced.
 */
let profileCacheRevision = 0;

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      // Default values
      ...DEFAULT_SETTINGS_VALUES,
      _hasHydrated: false,

      // Actions
      setDailyReminderEnabled: (enabled) => set({ dailyReminderEnabled: enabled }),
      setReminderTime: (time) => set({ reminderTime: time }),
      setProfileName: async (name) => {
        const displayName = name?.trim() ? name.trim() : null;
        profileCacheRevision++;
        await runInCloudSyncTransaction((tx) =>
          updateProfileInTransaction(tx, { displayName }),
        );
        profileCacheRevision++;
        set({ profileName: displayName });
      },
      setProfileImageUri: async (uri) => {
        const photoUri = uri?.trim() ? uri.trim() : null;
        profileCacheRevision++;
        await runInCloudSyncTransaction((tx) =>
          updateProfileInTransaction(tx, { photoUri }),
        );
        profileCacheRevision++;
        set({ profileImageUri: photoUri });
      },
      setTheme: (theme) => {
        const id = getThemeConfig(theme).id;
        Uniwind.setTheme(id);
        applyTitleFont(get().titleFont);
        set({ theme: id });
      },
      setTimelineEntryLength: (length) => {
        const safeLength = Math.max(1, Math.min(50, length));
        set({ timelineEntryLength: safeLength });
      },
      setDateIncludesDayOfWeek: (enabled) => set({ dateIncludesDayOfWeek: enabled }),
      setFirstDayOfWeek: (day) => set({ firstDayOfWeek: day }),
      setShowTimelineBorders: (enabled) => set({ showTimelineBorders: enabled }),
      setFestiveTouchesEnabled: (enabled) => set({ festiveTouchesEnabled: enabled }),
      setTitleFont: (fontId) => {
        const safeFontId = normalizeTitleFontSelection(fontId);
        applyTitleFont(safeFontId);
        set({ titleFont: safeFontId });
      },
      setBodyFontSize: (size) => set({ bodyFontSize: normalizeBodyFontSize(size) }),
      setBiometricUnlockEnabled: (enabled) => set({ biometricUnlockEnabled: enabled }),
      setAppLockDelaySeconds: (seconds) =>
        set({ appLockDelaySeconds: normalizeAppLockDelay(seconds) }),
      setCloudSyncWifiOnlyMedia: (enabled) => set({ cloudSyncWifiOnlyMedia: enabled }),
      setCloudRestore: (restore) => set({ cloudRestore: restore }),
      markCloudRestoreJournalRestored: (vaultId) =>
        set((state) =>
          state.cloudRestore?.vaultId === vaultId && !state.cloudRestore.journalRestoredAt
            ? { cloudRestore: { ...state.cloudRestore, journalRestoredAt: Date.now() } }
            : {},
        ),
      setAnalyticsEnabled: (enabled) => set({ analyticsEnabled: enabled }),
      setLastUpdateCheckAt: (checkedAt) => set({ lastUpdateCheckAt: checkedAt }),
      setCustomWorksheetTemplate: (template) =>
        set({ customWorksheetTemplate: template?.trim() ? template : null }),
      resetCustomWorksheetTemplate: () => set({ customWorksheetTemplate: null }),
      resetToDefaults: () => {
        Uniwind.setTheme(DEFAULT_SETTINGS_VALUES.theme);
        applyTitleFont(DEFAULT_SETTINGS_VALUES.titleFont);
        // Clears the profile too: a reload that read it before must not put it back.
        profileCacheRevision++;
        set((state) => ({
          ...DEFAULT_SETTINGS_VALUES,
          // Device bookkeeping, not settings: a reset device is not a fresh
          // install, and features it used stay found.
          lastSeenAppVersion: state.lastSeenAppVersion,
          newFeatureDotsSeen: state.newFeatureDotsSeen,
        }));
      },
      setJournalFocusAreas: (areas) => set({ journalFocusAreas: areas }),
      setJournalPromptsMode: (mode) => set({ journalPromptsMode: mode }),
      setActionDockY: (y) => set({ actionDockY: y }),
      setHasCompletedOnboarding: (completed) =>
        set(
          completed
            ? { hasCompletedOnboarding: true, isReplayingOnboarding: false }
            : { hasCompletedOnboarding: false },
        ),
      setIsReplayingOnboarding: (replaying) => set({ isReplayingOnboarding: replaying }),
      setSampleEntryIds: (ids) => set({ sampleEntryIds: ids }),
      setSampleEntriesBannerDismissed: (dismissed) =>
        set({ sampleEntriesBannerDismissed: dismissed }),
      setHasSeenHomeCoachMarks: (seen) => set({ hasSeenHomeCoachMarks: seen }),
      setLastSeenAppVersion: (version) => set({ lastSeenAppVersion: version }),
      setWhatsNewCard: (card) => set({ whatsNewCard: card }),
      markNewFeatureDotsSeen: (keys) =>
        set((state) => {
          const added = keys.filter((key) => !state.newFeatureDotsSeen.includes(key));
          return added.length
            ? { newFeatureDotsSeen: [...state.newFeatureDotsSeen, ...added] }
            : state;
        }),
      setPendingAchievement: (achievement) => set({ pendingAchievement: achievement }),
      setFestivePromptSeason: (season) => set({ festivePromptSeason: season }),
      setFestiveSwitch: (festiveSwitch) => set({ festiveSwitch }),
      setHasHydrated: (hydrated) => set({ _hasHydrated: hydrated }),
      markLegacyProfileMigrationComplete: () =>
        set({ legacyProfileMigrationComplete: true }),
    }),
    {
      name: 'tackbok-settings',
      // 2: dropped the unused profile email (#111).
      version: 2,
      storage: createJSONStorage(() => AsyncStorage),
      merge: (persistedState, currentState) => ({
        ...currentState,
        // Use the device theme only when no settings have been saved.
        ...(persistedState == null
          ? { theme: INITIAL_DEVICE_THEME_ID }
          : (persistedState as Partial<SettingsState>)),
      }),
      migrate: (persistedState) => {
        const legacy = persistedState as Record<string, unknown> | undefined;
        if (!legacy) return persistedState as SettingsState;
        const {
          googleDriveBackupEnabled: _legacyEnabled,
          backupFrequency: _legacyFrequency,
          profileEmail: _droppedProfileEmail,
          ...providerNeutral
        } = legacy;
        return {
          ...providerNeutral,
          cloudSyncWifiOnlyMedia:
            typeof providerNeutral.cloudSyncWifiOnlyMedia === 'boolean'
              ? providerNeutral.cloudSyncWifiOnlyMedia
              : false,
        } as unknown as SettingsState;
      },
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
          const safeThemeId = getThemeConfig(state.theme).id;
          const safeTitleFont = normalizeTitleFontSelection(state.titleFont);
          const safeBodyFontSize = normalizeBodyFontSize(state.bodyFontSize);
          Uniwind.setTheme(safeThemeId);
          if (
            state.theme !== safeThemeId ||
            state.titleFont !== safeTitleFont ||
            state.bodyFontSize !== safeBodyFontSize
          ) {
            useSettingsStore.setState({
              theme: safeThemeId,
              titleFont: safeTitleFont,
              bodyFontSize: safeBodyFontSize,
            });
          }

          applyTitleFont(safeTitleFont);
        } else {
          console.warn('Settings store rehydration failed');
          // `state` is unavailable here (persisted merge failed), so we cannot call
          // `state.setHasHydrated` — use the live store handle instead.
          useSettingsStore.getState().setHasHydrated(true);
        }
      },
      partialize: (state) => ({
        // These fields intentionally remain in the legacy store until the
        // SQLite profile row has committed. Rehydration itself persists state,
        // so dropping them earlier creates a kill window during first backfill.
        ...(state.legacyProfileMigrationComplete
          ? {}
          : {
              profileName: state.profileName,
              profileImageUri: state.profileImageUri,
            }),
        legacyProfileMigrationComplete: state.legacyProfileMigrationComplete,
        dailyReminderEnabled: state.dailyReminderEnabled,
        reminderTime: state.reminderTime,
        theme: state.theme,
        timelineEntryLength: state.timelineEntryLength,
        dateIncludesDayOfWeek: state.dateIncludesDayOfWeek,
        firstDayOfWeek: state.firstDayOfWeek,
        showTimelineBorders: state.showTimelineBorders,
        festiveTouchesEnabled: state.festiveTouchesEnabled,
        titleFont: state.titleFont,
        bodyFontSize: state.bodyFontSize,
        biometricUnlockEnabled: state.biometricUnlockEnabled,
        appLockDelaySeconds: state.appLockDelaySeconds,
        cloudSyncWifiOnlyMedia: state.cloudSyncWifiOnlyMedia,
        cloudRestore: state.cloudRestore,
        cloudSyncWaitingUploads: state.cloudSyncWaitingUploads,
        analyticsEnabled: state.analyticsEnabled,
        lastUpdateCheckAt: state.lastUpdateCheckAt,
        customWorksheetTemplate: state.customWorksheetTemplate,
        journalFocusAreas: state.journalFocusAreas,
        journalPromptsMode: state.journalPromptsMode,
        actionDockY: state.actionDockY,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        isReplayingOnboarding: state.isReplayingOnboarding,
        sampleEntryIds: state.sampleEntryIds,
        sampleEntriesBannerDismissed: state.sampleEntriesBannerDismissed,
        hasSeenHomeCoachMarks: state.hasSeenHomeCoachMarks,
        lastSeenAppVersion: state.lastSeenAppVersion,
        whatsNewCard: state.whatsNewCard,
        newFeatureDotsSeen: state.newFeatureDotsSeen,
        pendingAchievement: state.pendingAchievement,
        festivePromptSeason: state.festivePromptSeason,
        festiveSwitch: state.festiveSwitch,
      }),
    },
  ),
);

/**
 * Writes the persisted settings now instead of on the store's own schedule, for
 * changes that must survive the app closing straight after (an Android icon change).
 */
export async function flushSettings(): Promise<void> {
  const { storage, partialize, name, version } = useSettingsStore.persist.getOptions();
  if (!storage || !partialize || !name) return;
  await storage.setItem(name, {
    state: partialize(useSettingsStore.getState()),
    version,
  });
}

/** Updates the non-persisted profile read cache after a committed DB transaction. */
export function hydrateProfileCache(
  profile: Partial<{
    profileName: string | null;
    profileImageUri: string | null;
  }>,
): void {
  profileCacheRevision++;
  useSettingsStore.setState(profile);
}

/** Read before loading the profile from the database; see `applyProfileCacheReload`. */
export function getProfileCacheRevision(): number {
  return profileCacheRevision;
}

/**
 * Applies a profile read from the database if no profile write started or
 * finished since `revision`, and only the fields that changed. Returns whether
 * it applied.
 */
export function applyProfileCacheReload(
  revision: number,
  profile: {
    profileName: string | null;
    profileImageUri: string | null;
  },
): boolean {
  if (revision !== profileCacheRevision) return false;
  const current = useSettingsStore.getState();
  if (
    current.profileName !== profile.profileName ||
    current.profileImageUri !== profile.profileImageUri
  ) {
    useSettingsStore.setState(profile);
  }
  return true;
}

/** Drops the legacy persisted profile only after its SQLite row is durable. */
export function markLegacyProfileMigrationComplete(): void {
  useSettingsStore.getState().markLegacyProfileMigrationComplete();
}
