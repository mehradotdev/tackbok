/* eslint-disable @typescript-eslint/no-require-imports */
import { createElement } from 'react';
import { act, create } from 'react-test-renderer';
import { track } from '~/lib/analytics';

const mockFailIds = new Set<string>();
let mockGetAllCalls = 0;
let mockAppStateListener: ((state: string) => void) | undefined;
let mockMutationListener: (() => void) | undefined;
const mockScheduled = new Map<string, { trigger: { date: Date }; body: string }>();
let mockEntriesToday: unknown[] = [];
let mockLastResponse: unknown = null;
let mockTapListener: ((response: unknown) => void) | undefined;
const mockSettings = {
  dailyReminderEnabled: true,
  reminderTime: '21:00',
  journalFocusAreas: [] as string[],
  setDailyReminderEnabled: jest.fn(),
};

jest.mock('react-native', () => ({
  Platform: { OS: 'ios' },
  AppState: {
    addEventListener: (_: string, listener: (state: string) => void) => {
      mockAppStateListener = listener;
      return { remove: () => {} };
    },
  },
}));
jest.mock('expo-notifications', () => ({
  AndroidImportance: { DEFAULT: 3 },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date', DAILY: 'daily' },
  getPermissionsAsync: async () => ({ granted: true }),
  setNotificationHandler: jest.fn(),
  getLastNotificationResponseAsync: async () => mockLastResponse,
  addNotificationResponseReceivedListener: (listener: (response: unknown) => void) => {
    mockTapListener = listener;
    return { remove: () => {} };
  },
  setNotificationChannelAsync: jest.fn(),
  getAllScheduledNotificationsAsync: async () => {
    mockGetAllCalls++;
    return [...mockScheduled.keys()].map((identifier) => ({ identifier }));
  },
  cancelScheduledNotificationAsync: async (id: string) => {
    mockScheduled.delete(id);
  },
  scheduleNotificationAsync: async (request: {
    identifier: string;
    content: { body: string };
    trigger: { date: Date };
  }) => {
    if (mockFailIds.has(request.identifier)) throw new Error('could not schedule');
    mockScheduled.set(request.identifier, {
      trigger: request.trigger,
      body: request.content.body,
    });
    return request.identifier;
  },
}));
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageTag: 'en' }] }));
jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('~/lib/analytics', () => ({ track: jest.fn() }));
jest.mock('~/lib/settings', () => ({
  useSettingsStore: { getState: () => mockSettings, subscribe: jest.fn() },
}));
jest.mock('~/lib/i18n', () => ({
  getEffectiveSupportedLocale: () => 'en',
  translate: (_: string, key: string) => key,
  useLocaleStore: {
    getState: () => ({ localePreference: 'device' }),
    subscribe: jest.fn(),
  },
}));
jest.mock('~/lib/journalPrompts', () => ({
  getBuiltInJournalPromptTitles: () => ['a', 'b', 'c'],
}));
jest.mock('~/lib/cloudSync/runtime/mutationSignal', () => ({
  addCloudSyncMutationListener: (listener: () => void) => {
    mockMutationListener = listener;
    return { remove: () => {} };
  },
}));
jest.mock('~/db/queries', () => ({
  getEntriesForDay: async () => mockEntriesToday,
}));

const {
  cancelDailyReminder,
  initReminders,
  planReminderTimes,
  resyncReminder,
  scheduleDailyReminder,
  useReminderTapObserver,
  REMINDER_DAYS,
} = require('./reminders') as typeof import('./reminders');

const at = (...parts: [number, number, number, number?, number?, number?]) =>
  new Date(...parts);
const fmt = (date: Date) =>
  `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;

beforeEach(() => {
  mockScheduled.clear();
  mockEntriesToday = [];
  mockFailIds.clear();
  mockSettings.dailyReminderEnabled = true;
  mockSettings.reminderTime = '21:00';
});
afterEach(() => jest.useRealTimers());

describe('planReminderTimes', () => {
  it('starts today when the time is still ahead and nothing is written', () => {
    const times = planReminderTimes(at(2026, 11, 8, 20, 30), '21:00', false);
    expect(times).toHaveLength(REMINDER_DAYS);
    expect(times.slice(0, 2).map(fmt)).toEqual(['12/8 21:00', '12/9 21:00']);
  });

  it('skips today once an entry exists', () => {
    const times = planReminderTimes(at(2026, 11, 8, 20, 30), '21:00', true);
    expect(times).toHaveLength(REMINDER_DAYS);
    expect(fmt(times[0]!)).toBe('12/9 21:00');
  });

  it('skips today when its time has passed', () => {
    expect(fmt(planReminderTimes(at(2026, 11, 8, 21, 0), '21:00', false)[0]!)).toBe(
      '12/9 21:00',
    );
  });

  it('treats a time just after midnight as the new day', () => {
    // 23:59 with a 00:05 reminder: the next one is in six minutes, tomorrow's date.
    const late = planReminderTimes(at(2026, 11, 8, 23, 59), '00:05', false);
    expect(fmt(late[0]!)).toBe('12/9 0:05');
    // Writing at 23:59 covers the 8th, not the reminder for the 9th.
    expect(fmt(planReminderTimes(at(2026, 11, 8, 23, 59), '00:05', true)[0]!)).toBe(
      '12/9 0:05',
    );
    // At 00:01 on the 9th, an entry written on the 9th skips that day.
    expect(fmt(planReminderTimes(at(2026, 11, 9, 0, 1), '00:05', true)[0]!)).toBe(
      '12/10 0:05',
    );
  });

  it('keeps the wall-clock time across month ends and DST changes', () => {
    const times = planReminderTimes(at(2027, 1, 27, 22), '21:00', false, 40);
    expect(times.every((time) => time.getHours() === 21 && time.getMinutes() === 0)).toBe(
      true,
    );
    expect(fmt(times[1]!)).toBe('3/1 21:00');
    // US/EU spring-forward days. Jest can't pin a zone per file, so this only
    // crosses a change where the runner's zone has one; the dates are built
    // from calendar parts either way.
    expect(fmt(times[14]!)).toBe('3/14 21:00');
    expect(fmt(times[28]!)).toBe('3/28 21:00');
  });

  it('falls back to 9:00 for an unreadable time', () => {
    expect(fmt(planReminderTimes(at(2026, 11, 8, 8), 'nope', false)[0]!)).toBe(
      '12/8 9:00',
    );
  });
});

describe('scheduling', () => {
  beforeEach(() => {
    jest.useFakeTimers({
      now: at(2026, 11, 8, 20, 30),
      doNotFake: ['nextTick', 'setImmediate'],
    });
  });

  it('replaces the old repeating reminder with one per day', async () => {
    mockScheduled.set('daily-reminder', { trigger: { date: new Date(0) }, body: '' });
    mockScheduled.set('someone-else', { trigger: { date: new Date(0) }, body: '' });
    await resyncReminder();
    expect(mockScheduled.has('daily-reminder')).toBe(false);
    // Only reminder IDs are touched.
    expect(mockScheduled.has('someone-else')).toBe(true);
    const ids = [...mockScheduled.keys()].filter((id) =>
      id.startsWith('daily-reminder-'),
    );
    expect(ids).toHaveLength(REMINDER_DAYS);
    expect(ids[0]).toBe('daily-reminder-2026-12-08');
    // Stays clear of iOS's 64 pending notifications, with the other one counted.
    expect(mockScheduled.size).toBeLessThanOrEqual(64);
  });

  it('drops today after an entry is written, and brings it back if it goes', async () => {
    await resyncReminder();
    expect(mockScheduled.has('daily-reminder-2026-12-08')).toBe(true);
    mockEntriesToday = [{}];
    await resyncReminder();
    expect(mockScheduled.has('daily-reminder-2026-12-08')).toBe(false);
    expect(mockScheduled.has('daily-reminder-2026-12-09')).toBe(true);
    expect(mockScheduled.size).toBe(REMINDER_DAYS);
    mockEntriesToday = [];
    await resyncReminder();
    expect(mockScheduled.has('daily-reminder-2026-12-08')).toBe(true);
  });

  it('moves every reminder when the time changes', async () => {
    await scheduleDailyReminder('21:00');
    await scheduleDailyReminder('07:15');
    const times = [...mockScheduled.values()].map((value) => fmt(value.trigger.date));
    expect(times).toHaveLength(REMINDER_DAYS);
    // 07:15 today has passed at 20:30.
    expect(times[0]).toBe('12/9 7:15');
    expect(times.every((time) => time.endsWith(' 7:15'))).toBe(true);
  });

  it('leaves one reminder per day when reschedules overlap', async () => {
    await Promise.all([
      resyncReminder(),
      resyncReminder(),
      scheduleDailyReminder('21:00'),
    ]);
    expect(mockScheduled.size).toBe(REMINDER_DAYS);
  });

  it('ends at the new time when a time change races a resync', async () => {
    await resyncReminder();
    const resync = resyncReminder();
    // As Settings does it: save the time, then reschedule.
    mockSettings.reminderTime = '07:15';
    await Promise.all([resync, scheduleDailyReminder('07:15')]);
    const times = [...mockScheduled.values()].map((value) => fmt(value.trigger.date));
    expect(times).toHaveLength(REMINDER_DAYS);
    expect(times.every((time) => time.endsWith(' 7:15'))).toBe(true);
  });

  it('follows a toggle-on that saves once its schedule resolves', async () => {
    mockSettings.dailyReminderEnabled = false;
    const toggleOn = (async () => {
      await scheduleDailyReminder('21:00');
      mockSettings.dailyReminderEnabled = true;
    })();
    const resync = resyncReminder();
    await Promise.all([toggleOn, resync]);
    expect(mockScheduled.size).toBe(REMINDER_DAYS);
  });

  it('keeps a pending reminder that is due within the minute', async () => {
    await resyncReminder();
    jest.setSystemTime(at(2026, 11, 8, 20, 59, 30));
    await resyncReminder();
    expect(mockScheduled.has('daily-reminder-2026-12-08')).toBe(true);
  });

  it('leaves out a reminder due within the minute', async () => {
    mockSettings.reminderTime = '20:31';
    await resyncReminder();
    expect(mockScheduled.has('daily-reminder-2026-12-08')).toBe(false);
    expect(mockScheduled.has('daily-reminder-2026-12-09')).toBe(true);
  });

  it('keeps scheduling the other days when one fails', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    await resyncReminder();
    mockScheduled.clear();
    mockFailIds.add('daily-reminder-2026-12-10');
    await resyncReminder();
    expect(mockScheduled.size).toBe(REMINDER_DAYS - 1);
    expect(mockScheduled.has('daily-reminder-2026-12-11')).toBe(true);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it('follows a toggle-off that waits for its cancel before saving', async () => {
    await resyncReminder();
    // As Settings does it: cancel, then flip the flag once that resolves. A
    // resync asked for in between must see the flag off.
    const toggleOff = (async () => {
      await cancelDailyReminder();
      mockSettings.dailyReminderEnabled = false;
    })();
    const resync = resyncReminder();
    await Promise.all([toggleOff, resync]);
    expect(mockScheduled.size).toBe(0);
  });

  it('reads the settings when its turn comes, not when it was asked', async () => {
    // A resync asked for while another reschedule runs, then the reminder is
    // turned off before its turn: it must not bring the reminders back.
    const running = scheduleDailyReminder('21:00');
    const resync = resyncReminder();
    mockSettings.dailyReminderEnabled = false;
    await Promise.all([running, resync]);
    expect(mockScheduled.size).toBe(0);
  });

  // initReminders runs once per module, so one test covers what it wires up.
  it('resyncs after journal writes and when the app comes back on a later day', async () => {
    const flush = () => new Promise((resolve) => setImmediate(resolve));
    initReminders();
    await flush();
    await flush();
    expect(mockScheduled.has('daily-reminder-2026-12-08')).toBe(true);
    // Same day: nothing to do.
    mockScheduled.clear();
    mockAppStateListener?.('active');
    await flush();
    expect(mockScheduled.size).toBe(0);
    jest.setSystemTime(at(2026, 11, 9, 8));
    mockAppStateListener?.('active');
    for (let i = 0; i < 5; i++) await flush();
    expect(mockScheduled.has('daily-reminder-2026-12-09')).toBe(true);
    expect(mockScheduled.size).toBe(REMINDER_DAYS);

    // Today's entry arrives in a burst of commits (an import): one resync,
    // once they settle, and today's reminder goes.
    jest.setSystemTime(at(2026, 11, 9, 20));
    mockEntriesToday = [{}];
    mockMutationListener?.();
    mockMutationListener?.();
    await flush();
    expect(mockScheduled.has('daily-reminder-2026-12-09')).toBe(true);
    const callsBefore = mockGetAllCalls;
    jest.advanceTimersByTime(1000);
    for (let i = 0; i < 5; i++) await flush();
    // One resync for the burst.
    expect(mockGetAllCalls - callsBefore).toBe(1);
    expect(mockScheduled.has('daily-reminder-2026-12-09')).toBe(false);
    expect(mockScheduled.has('daily-reminder-2026-12-10')).toBe(true);
  });

  it('cancels everything when the reminder is off', async () => {
    await resyncReminder();
    mockSettings.dailyReminderEnabled = false;
    await resyncReminder();
    expect(mockScheduled.size).toBe(0);
  });
});

test('a reminder tap counts once, even when a remounted root is handed it again', async () => {
  const tapOn = (day: string, date: number) => ({
    notification: {
      date,
      request: { identifier: `daily-reminder-${day}`, content: { data: {} } },
    },
  });
  const Observer = () => {
    useReminderTapObserver();
    return null;
  };
  const mount = async () => {
    let root!: ReturnType<typeof create>;
    await act(async () => {
      root = create(createElement(Observer));
    });
    return root;
  };

  (await mount()).unmount();
  expect(track).not.toHaveBeenCalled();

  mockLastResponse = tapOn('2026-12-08', 1);
  (await mount()).unmount();
  await mount();
  mockTapListener?.(mockLastResponse);
  expect(track).toHaveBeenCalledTimes(1);
  expect(track).toHaveBeenCalledWith('reminder_opened');

  mockTapListener?.(tapOn('2026-12-09', 2));
  expect(track).toHaveBeenCalledTimes(2);
});
