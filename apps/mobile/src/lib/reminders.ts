import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
// Named enum imports: import/namespace misses enums in the SDK 58 build output.
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import { getLocales } from 'expo-localization';
import { router, type Href } from 'expo-router';
import { track } from '~/lib/analytics';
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
import { addCloudSyncMutationListener } from '~/lib/cloudSync/runtime/mutationSignal';

/**
 * Daily reminder — local notifications driven by the `dailyReminderEnabled` /
 * `reminderTime` settings. No push/remote involved.
 *
 * One one-off notification per day for the next `REMINDER_DAYS` days rather than
 * one repeating notification, so a day that already has an entry can be
 * skipped (#312). A repeating trigger can't start later than its next
 * occurrence, so there is no repeating tail.
 * shortcut: someone who doesn't open the app for `REMINDER_DAYS` days stops
 * getting reminders; add a tail (or a background refresh) if that matters.
 *
 * Notification text is baked at schedule time, so anything that changes it
 * (language, focus areas, time) must trigger a reschedule. `resyncReminder()`
 * runs on every app launch, on language and focus-area changes, after a
 * journal write (here or by sync), and when the app comes back on a later day,
 * to keep reality matching the settings and the journal.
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

/** Builds one notification's content per call, each with a random prompt. */
function reminderContentFactory(locale: SupportedLocale) {
  const t: TranslationFunction = (key, params) => translate(locale, key, params);
  const pool = getBuiltInJournalPromptTitles(
    t,
    useSettingsStore.getState().journalFocusAreas,
  );
  const title = t('notifications.dailyReminder');
  const fallback = t('gratitude.whatAreYouGratefulForToday');
  return () => {
    const body =
      pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : fallback;
    return {
      title,
      body,
      // Carry the prompt into the tap target so the entry editor opens with the
      // exact question the user tapped, not a fresh random one.
      data: { url: `${NEW_ENTRY_ROUTE}?promptTitle=${encodeURIComponent(body)}` },
    };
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

async function scheduledReminderIds(): Promise<string[]> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  return scheduled.map((request) => request.identifier).filter(isReminderId);
}

async function cancelAllReminders(): Promise<void> {
  // Also removes the repeating reminder scheduled before #312.
  const ids = await scheduledReminderIds();
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
}

/**
 * A reminder due sooner than this is left out: by the time it is scheduled it
 * may be in the past, which iOS rejects.
 */
const MIN_LEAD_MS = 60_000;

/**
 * Schedules the planned reminders. Reminders keep one ID per day, so a new
 * one replaces the old one in place; only days no longer planned (and the
 * pre-#312 repeating reminder) are cancelled. A day that fails to schedule is
 * skipped rather than ending the run, so one error never empties the schedule.
 */
async function applyReminders(time: string): Promise<void> {
  const locale = getCurrentLocale();
  await ensureAndroidChannel(locale);
  const checkedAt = new Date();
  const written = await hasEntryToday(checkedAt);
  const now = new Date();
  // The entry check was for the day it ran on; past midnight it says nothing.
  const planned = planReminderTimes(
    now,
    time,
    written && dayKey(now) === dayKey(checkedAt),
  );
  // A reminder due within the minute that is already pending stays; it just
  // isn't scheduled again.
  const wanted = new Set(planned.map((at) => `${DAILY_REMINDER_ID}-${dayKey(at)}`));
  const times = planned.filter((at) => at.getTime() - now.getTime() > MIN_LEAD_MS);
  const stale = (await scheduledReminderIds()).filter((id) => !wanted.has(id));
  await Promise.all(
    stale.map((id) => Notifications.cancelScheduledNotificationAsync(id)),
  );

  const content = reminderContentFactory(locale);
  let failure: unknown;
  for (const at of times) {
    try {
      await Notifications.scheduleNotificationAsync({
        identifier: `${DAILY_REMINDER_ID}-${dayKey(at)}`,
        content: content(),
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: at,
          channelId: ANDROID_CHANNEL_ID,
        },
      });
    } catch (error) {
      failure ??= error;
    }
  }
  if (failure) {
    console.warn('Some daily reminders could not be scheduled:', failure);
  }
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
 * Calling it any number of times leaves exactly one per day. Each day gets its
 * own prompt.
 */
export function scheduleDailyReminder(time: string): Promise<void> {
  return serialized(() => applyReminders(time));
}

export function cancelDailyReminder(): Promise<void> {
  return serialized(cancelAllReminders);
}

/**
 * The local day and UTC offset of the last resync. The reminders are fixed
 * instants, so after a time-zone change they need rebuilding to keep the
 * wall-clock time.
 */
let lastResyncKey: string | undefined;
const resyncKey = (date: Date) => `${dayKey(date)} ${date.getTimezoneOffset()}`;

/**
 * Makes the OS schedule match the persisted settings. Heals OS reboots,
 * reinstall-with-restored-settings, missed reschedules, and permission
 * revoked behind our back (in which case the toggle flips off).
 *
 * Reads the settings when its turn in the queue comes, so a toggle or time
 * change made meanwhile is never undone by an older resync.
 *
 * Best-effort background healing: never throws (callers fire-and-forget),
 * and a failed resync leaves settings untouched so the next launch retries.
 */
export async function resyncReminder(): Promise<void> {
  try {
    await serialized(async () => {
      const key = resyncKey(new Date());
      const { dailyReminderEnabled, setDailyReminderEnabled } =
        useSettingsStore.getState();
      if (!dailyReminderEnabled) {
        await cancelAllReminders();
      } else if (!(await hasReminderPermission())) {
        setDailyReminderEnabled(false);
        await cancelAllReminders();
      } else {
        // Read after the permission check, which can take a moment.
        await applyReminders(useSettingsStore.getState().reminderTime);
      }
      // Only once it worked, so a failure is retried on the next foreground.
      lastResyncKey = key;
    });
  } catch (error) {
    console.warn('Failed to resync daily reminder:', error);
  }
}

let settle: ReturnType<typeof setTimeout> | undefined;

/**
 * A resync once things settle (1 s): for journal writes and sync passes, which
 * come in bursts (an import commits many times; a restore refreshes every few
 * seconds).
 *
 * shortcut: a background sync pass (the app closed) doesn't resync, so an
 * entry written today on another device still lets today's reminder fire there
 * unless the app is opened; resync in the background task if that matters.
 */
export function requestReminderResync(): void {
  clearTimeout(settle);
  settle = setTimeout(() => void resyncReminder(), 1000);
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
  // Any journal write committed on this device (the editor, an import, Other
  // Versions, Delete All) can add or remove today's entry.
  addCloudSyncMutationListener(requestReminderResync);
  // Back in the app on a later day, or in another time zone: move the 60-day
  // window along (even if the app was never closed) or keep the wall-clock time.
  AppState.addEventListener('change', (state) => {
    if (state === 'active' && lastResyncKey !== resyncKey(new Date())) {
      void resyncReminder();
    }
  });

  void resyncReminder();
}

// Kept for this JS runtime only, like the native side keeps its last response: a
// remounted root (Android, reopened after Back) is handed the same tap again.
let countedTap: string | undefined;

function countReminderTap({ notification }: Notifications.NotificationResponse) {
  const { identifier } = notification.request;
  const tap = `${identifier} ${notification.date}`;
  if (!isReminderId(identifier) || tap === countedTap) return;
  countedTap = tap;
  track('reminder_opened');
}

function redirectFromNotification(response: Notifications.NotificationResponse | null) {
  if (response) countReminderTap(response);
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
