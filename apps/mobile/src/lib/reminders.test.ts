/* eslint-disable @typescript-eslint/no-require-imports */
const mockScheduled = new Map<string, { trigger: { date: Date }; body: string }>();
let mockEntriesToday: unknown[] = [];
const mockSettings = {
  dailyReminderEnabled: true,
  reminderTime: '21:00',
  journalFocusAreas: [] as string[],
  setDailyReminderEnabled: jest.fn(),
};

jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
jest.mock('expo-notifications', () => ({
  AndroidImportance: { DEFAULT: 3 },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date', DAILY: 'daily' },
  getPermissionsAsync: async () => ({ granted: true }),
  setNotificationChannelAsync: jest.fn(),
  getAllScheduledNotificationsAsync: async () =>
    [...mockScheduled.keys()].map((identifier) => ({ identifier })),
  cancelScheduledNotificationAsync: async (id: string) => {
    mockScheduled.delete(id);
  },
  scheduleNotificationAsync: async (request: {
    identifier: string;
    content: { body: string };
    trigger: { date: Date };
  }) => {
    mockScheduled.set(request.identifier, {
      trigger: request.trigger,
      body: request.content.body,
    });
    return request.identifier;
  },
}));
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageTag: 'en' }] }));
jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('~/lib/settings', () => ({
  useSettingsStore: { getState: () => mockSettings, subscribe: jest.fn() },
}));
jest.mock('~/lib/i18n', () => ({
  getEffectiveSupportedLocale: () => 'en',
  translate: (_: string, key: string) => key,
  useLocaleStore: { getState: () => ({ localePreference: 'device' }) },
}));
jest.mock('~/lib/journalPrompts', () => ({
  getBuiltInJournalPromptTitles: () => ['a', 'b', 'c'],
}));
jest.mock('~/db/queries', () => ({
  getEntriesForDay: async () => mockEntriesToday,
}));

const { planReminderTimes, resyncReminder, scheduleDailyReminder, REMINDER_DAYS } =
  require('./reminders') as typeof import('./reminders');

const at = (...parts: [number, number, number, number?, number?]) => new Date(...parts);
const fmt = (date: Date) =>
  `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;

beforeEach(() => {
  mockScheduled.clear();
  mockEntriesToday = [];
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

  it('never leaves duplicates when reschedules overlap', async () => {
    await Promise.all([
      resyncReminder(),
      resyncReminder(),
      scheduleDailyReminder('21:00'),
    ]);
    expect(mockScheduled.size).toBe(REMINDER_DAYS);
  });

  it('cancels everything when the reminder is off', async () => {
    await resyncReminder();
    mockSettings.dailyReminderEnabled = false;
    await resyncReminder();
    expect(mockScheduled.size).toBe(0);
  });
});
