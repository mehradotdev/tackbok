import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
// Named enum imports: import/namespace misses enums in the SDK 58 build output.
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import { getLocales } from 'expo-localization';
import { router, type Href } from 'expo-router';
import { useSettingsStore } from '~/lib/settings';
import {
  getEffectiveSupportedLocale,
  translate,
  useLocaleStore,
  type SupportedLocale,
  type TranslationFunction,
} from '~/lib/i18n';
import { getBuiltInJournalPromptTitles } from '~/lib/journalPrompts';
import { getEntriesForDay } from '~/db/queries';

/**
 * Daily reminder — local notifications driven by the `dailyReminderEnabled` /
 * `reminderTime` settings. No push/remote involved.
 *
 * One one-off notification per day for the next `REMINDER_DAYS` days rather than
 * one repeating notification, so a day that already has an entry can be
 * skipped (#312). A repeating trigger can't start later than its next
 * occurrence, so there is no repeating tail: someone who doesn't open the app
 * for `REMINDER_DAYS` days stops getting reminders.
 *
 * Notification text is baked at schedule time, so anything that changes it
 * (language, focus areas, time) must trigger a reschedule. `resyncReminder()`
 * runs on every app launch, on language and focus-area changes, and after an
 * entry is saved or deleted, to keep reality matching the settings and the
 * journal.
 */

/** The repeating reminder before #312 used exactly this ID; the daily ones add `-<date>`. */
const DAILY_REMINDER_ID = 'daily-reminder';
/**
 * iOS keeps at most 64 pending notifications per app and drops the rest. The
 * reminder is the app's only scheduled notification; leave headroom anyway.
 */
export const REMINDER_DAYS = 60;
const ANDROID_CHANNEL_ID = 'daily-reminder';
const NEW_ENTRY_ROUTE = '/gratitudeEntry';

function getCurrentLocale(): SupportedLocale {
  const deviceLocale = getLocales()[0]?.languageTag ?? null;
  return getEffectiveSupportedLocale(
    deviceLocale,
    useLocaleStore.getState().localePreference,
  );
}

function parseReminderTime(time: string): { hour: number; minute: number } {
  const [hourRaw, minuteRaw] = time.split(':');
  const hour = Number(hourRaw);
  const minute = Number(minuteRaw);
  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return { hour: 9, minute: 0 };
  }
  return { hour, minute };
}

function isPermissionGranted(settings: Notifications.NotificationPermissionsStatus) {
  return settings.granted || settings.ios?.status === IosAuthorizationStatus.PROVISIONAL;
}

export async function hasReminderPermission(): Promise<boolean> {
  return isPermissionGranted(await Notifications.getPermissionsAsync());
}

/**
 * Returns true when notifications are (or become) allowed. Safe to call
 * repeatedly; only prompts while the OS still allows asking.
 */
export async function requestReminderPermission(): Promise<boolean> {
  const existing = await Notifications.getPermissionsAsync();
  if (isPermissionGranted(existing)) {
    return true;
  }
  if (!existing.canAskAgain) {
    return false;
  }
  return isPermissionGranted(await Notifications.requestPermissionsAsync());
}

async function ensureAndroidChannel(locale: SupportedLocale) {
  if (Platform.OS !== 'android') {
    return;
  }
  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
    name: translate(locale, 'notifications.dailyReminder'),
    importance: AndroidImportance.DEFAULT,
  });
}

function buildReminderContent(locale: SupportedLocale) {
  const t: TranslationFunction = (key, params) => translate(locale, key, params);
  const pool = getBuiltInJournalPromptTitles(
    t,
    useSettingsStore.getState().journalFocusAreas,
  );
  const body =
    pool.length > 0
      ? pool[Math.floor(Math.random() * pool.length)]
      : t('gratitude.whatAreYouGratefulForToday');
  return {
    title: t('notifications.dailyReminder'),
    body,
    // Carry the prompt into the tap target so the entry editor opens with the
    // exact question the user tapped, not a fresh random one.
    data: { url: `${NEW_ENTRY_ROUTE}?promptTitle=${encodeURIComponent(body)}` },
  };
}

/**
 * When the next `days` reminders go off: `time` (HH:mm) on each local day from
 * today, skipping times already past and today when it has an entry. Built from
 * calendar days, so a DST change keeps the wall-clock time.
 */
export function planReminderTimes(
  now: Date,
  time: string,
  writtenToday: boolean,
  days = REMINDER_DAYS,
): Date[] {
  const { hour, minute } = parseReminderTime(time);
  const times: Date[] = [];
  for (let offset = 0; times.length < days; offset++) {
    const at = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + offset,
      hour,
      minute,
    );
    if (offset === 0 && (writtenToday || at <= now)) continue;
    times.push(at);
  }
  return times;
}

const dayKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;

async function hasEntryToday(now: Date): Promise<boolean> {
  try {
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return (await getEntriesForDay(dayStart.getTime())).length > 0;
  } catch {
    // Better one reminder too many than none at all.
    return false;
  }
}

const isReminderId = (id: string) =>
  id === DAILY_REMINDER_ID || id.startsWith(`${DAILY_REMINDER_ID}-`);

async function cancelAllReminders(): Promise<void> {
  // Also removes the repeating reminder scheduled before #312.
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .map((request) => request.identifier)
      .filter(isReminderId)
      .map((id) => Notifications.cancelScheduledNotificationAsync(id)),
  );
}

// Launch, a save and a settings change can all reschedule at once; run them in
// turn so one's cancel never lands between another's schedules.
let reminderQueue: Promise<unknown> = Promise.resolve();
function serialized<T>(task: () => Promise<T>): Promise<T> {
  const run = reminderQueue.then(task, task);
  reminderQueue = run.catch(() => {});
  return run;
}

/**
 * (Re)schedules the daily reminders at `time` (HH:mm) for the next
 * `REMINDER_DAYS` days, leaving out today when it already has an entry.
 * Cancels every earlier reminder first, so calling it any number of times
 * leaves exactly one per day. Each day gets its own prompt.
 */
export function scheduleDailyReminder(time: string): Promise<void> {
  return serialized(async () => {
    const locale = getCurrentLocale();
    await ensureAndroidChannel(locale);
    const now = new Date();
    const times = planReminderTimes(now, time, await hasEntryToday(now));
    await cancelAllReminders();
    for (const at of times) {
      await Notifications.scheduleNotificationAsync({
        identifier: `${DAILY_REMINDER_ID}-${dayKey(at)}`,
        content: buildReminderContent(locale),
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: at,
          channelId: ANDROID_CHANNEL_ID,
        },
      });
    }
  });
}

export function cancelDailyReminder(): Promise<void> {
  return serialized(cancelAllReminders);
}

/**
 * Makes the OS schedule match the persisted settings. Heals OS reboots,
 * reinstall-with-restored-settings, missed reschedules, and permission
 * revoked behind our back (in which case the toggle flips off).
 *
 * Best-effort background healing: never throws (callers fire-and-forget),
 * and a failed resync leaves settings untouched so the next launch retries.
 */
export async function resyncReminder(): Promise<void> {
  try {
    const { dailyReminderEnabled, reminderTime, setDailyReminderEnabled } =
      useSettingsStore.getState();

    if (!dailyReminderEnabled) {
      await cancelDailyReminder();
      return;
    }

    if (!(await hasReminderPermission())) {
      setDailyReminderEnabled(false);
      await cancelDailyReminder();
      return;
    }

    await scheduleDailyReminder(reminderTime);
  } catch (error) {
    console.warn('Failed to resync daily reminder:', error);
  }
}

let remindersInitialized = false;

/**
 * One-time bootstrap: suppress the reminder while the app is foregrounded,
 * resync the schedule with settings, and re-bake notification text when the
 * language changes. Call once after both settings and locale stores hydrate.
 */
export function initReminders(): void {
  if (remindersInitialized) {
    return;
  }
  remindersInitialized = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: false,
      shouldShowList: false,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });

  useLocaleStore.subscribe((state, prev) => {
    if (state.localePreference !== prev.localePreference) {
      void resyncReminder();
    }
  });
  // The prompts in the reminders come from the focus areas.
  useSettingsStore.subscribe((state, prev) => {
    if (state.journalFocusAreas !== prev.journalFocusAreas) {
      void resyncReminder();
    }
  });

  void resyncReminder();
}

function redirectFromNotification(response: Notifications.NotificationResponse | null) {
  const url = response?.notification.request.content.data?.url;
  if (typeof url === 'string' && url.startsWith('/')) {
    router.push(url as Href);
  }
}

/**
 * Navigates to the new-entry screen when the app is opened from a reminder
 * tap — cold start (last response) and warm/background taps (listener).
 * Render inside the root navigator so navigation targets a mounted router.
 */
export function useReminderTapObserver(): void {
  useEffect(() => {
    let isMounted = true;

    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (isMounted) {
        redirectFromNotification(response);
      }
    });

    const subscription = Notifications.addNotificationResponseReceivedListener(
      redirectFromNotification,
    );

    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, []);
}
