import {
  appUpdatedFromBefore,
  appUpdatedThisLaunch,
  recordLastSeenAppVersion,
  resetAppUpdatedThisLaunch,
} from './appVersion';

let mockSettings: { hasCompletedOnboarding: boolean; lastSeenAppVersion: string | null };
const mockSetLastSeen = jest.fn((version: string) => {
  mockSettings.lastSeenAppVersion = version;
});
const mockSetWhatsNewCard = jest.fn();
jest.mock('~/lib/settings', () => ({
  useSettingsStore: {
    getState: () => ({
      ...mockSettings,
      setLastSeenAppVersion: mockSetLastSeen,
      setWhatsNewCard: mockSetWhatsNewCard,
    }),
  },
}));
let mockVersion = '2.0.0';
jest.mock('expo-constants', () => ({
  get expoConfig() {
    return { version: mockVersion };
  },
}));

beforeEach(() => {
  mockVersion = '2.0.0';
  mockSetWhatsNewCard.mockClear();
});

function launch(hasCompletedOnboarding: boolean, lastSeenAppVersion: string | null) {
  mockSettings = { hasCompletedOnboarding, lastSeenAppVersion };
  resetAppUpdatedThisLaunch();
}

test.each([
  ['an update from 1.x, which stored no version', true, null, true],
  ['an update from an older 2.x', true, '1.9.9', true],
  ['the same version again', true, '2.0.0', false],
  ['a fresh install', false, null, false],
  ['a newer recorded version', true, '2.1.0', false],
  ['an unreadable record', true, 'v2', false],
] as const)('%s', (_name, onboarded, lastSeen, expected) => {
  launch(onboarded, lastSeen);
  expect(appUpdatedThisLaunch()).toBe(expected);
});

test('recording this launch does not hide the update until the next launch', () => {
  launch(true, '1.0.3');
  recordLastSeenAppVersion();
  expect(mockSetLastSeen).toHaveBeenCalledWith('2.0.0');
  expect(appUpdatedThisLaunch()).toBe(true);
  resetAppUpdatedThisLaunch();
  expect(appUpdatedThisLaunch()).toBe(false);
});

test('a fresh install that finishes onboarding this launch still does not count', () => {
  launch(false, null);
  recordLastSeenAppVersion();
  mockSettings.hasCompletedOnboarding = true;
  expect(appUpdatedThisLaunch()).toBe(false);
});

test.each([
  ['an update from 1.x, which stored no version', true, null, true],
  ['an update from a recorded 1.x', true, '1.9.9', true],
  ['the same version again', true, '2.0.0', false],
  ['a fresh install', false, null, false],
] as const)('updated from before 2: %s', (_name, onboarded, lastSeen, expected) => {
  launch(onboarded, lastSeen);
  expect(appUpdatedFromBefore(2)).toBe(expected);
});

test('an update within 2.x is not an update from before 2', () => {
  mockVersion = '2.1.0';
  launch(true, '2.0.0');
  expect(appUpdatedThisLaunch()).toBe(true);
  expect(appUpdatedFromBefore(2)).toBe(false);
});

test('the first launch after an update puts up the "What\'s new" card, once', () => {
  launch(true, '1.9.9');
  recordLastSeenAppVersion(1000);
  expect(mockSetWhatsNewCard).toHaveBeenCalledWith({ version: '2.0.0', since: 1000 });
  mockSetWhatsNewCard.mockClear();
  // The same launch records again (a dev setup): nothing changes.
  recordLastSeenAppVersion(2000);
  expect(mockSetWhatsNewCard).not.toHaveBeenCalled();
});

test.each([
  ['a fresh install', false, null],
  ['the same version again', true, '2.0.0'],
] as const)('no "What\'s new" card for %s', (_name, onboarded, lastSeen) => {
  launch(onboarded, lastSeen);
  recordLastSeenAppVersion();
  expect(mockSetWhatsNewCard).not.toHaveBeenCalled();
});
