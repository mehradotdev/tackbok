import React, { useEffect } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import type { CloudSyncSnapshot } from '~/lib/cloudSync/ui';
import { SyncCancelledError } from '~/lib/cloudSync/snapshot/sync/errors';
import { en as mockEn } from '~/lib/i18n/translations/en';
import { translate as mockTranslate } from '~/lib/i18n/translations';
import { CloudSyncActionError } from '~/lib/cloudSync/ui';
import { PULL_SPINNER_MAX_MS, useHomeSyncRefresh } from './useHomeSyncRefresh';

jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageTag: 'en-US', regionCode: 'US' }],
}));
const mockToast = { success: jest.fn(), error: jest.fn(), info: jest.fn() };
jest.mock('~/components/ui/toast', () => ({
  get toast() {
    return mockToast;
  },
}));
jest.mock('~/lib/i18n', () => ({
  useTranslation: () => ({
    t: (key: keyof typeof mockEn, params?: Record<string, number>) =>
      mockTranslate('en', key, params),
  }),
}));
const mockSyncNow = jest.fn<Promise<boolean>, []>();
let mockSnapshot: Pick<CloudSyncSnapshot, 'configured' | 'status'>;
const mockRefresh = jest.fn(() => Promise.resolve());
jest.mock('~/lib/cloudSync/ui', () => ({
  CloudSyncActionError: class CloudSyncActionError extends Error {
    category: string;
    constructor(category: string) {
      super(category);
      this.category = category;
    }
  },
  syncNow: () => mockSyncNow(),
  useCloudSyncSnapshot: () => ({ snapshot: mockSnapshot, refresh: mockRefresh }),
}));

type Refresh = ReturnType<typeof useHomeSyncRefresh>;
let latest: Refresh;
function Harness({ onValue }: { onValue: (value: Refresh) => void }) {
  const value = useHomeSyncRefresh();
  useEffect(() => onValue(value), [onValue, value]);
  return null;
}
let root: ReactTestRenderer;
const render = () =>
  act(() => {
    root?.unmount();
    root = create(
      <Harness
        onValue={(value) => {
          latest = value;
        }}
      />,
    );
  });

function deferred() {
  let resolve!: (value: boolean) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<boolean>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

/** Pulls, then lets the pull's sync settle with `outcome`. */
async function pullAndSettle(outcome: () => Promise<boolean>) {
  mockSyncNow.mockImplementationOnce(outcome);
  render();
  await act(async () => latest.onRefresh());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useRealTimers();
  mockSnapshot = { configured: true, status: 'synced' };
});
afterEach(() => act(() => root?.unmount()));

test('offers no pull to refresh without a connected cloud backup', async () => {
  mockSnapshot = { configured: false, status: 'off' };
  render();
  expect(latest.enabled).toBe(false);
  await act(async () => latest.onRefresh());
  expect(mockSyncNow).not.toHaveBeenCalled();
  expect(latest.refreshing).toBe(false);
});

test('a pull runs Sync now and reports success once the status is fresh', async () => {
  await pullAndSettle(async () => true);
  expect(mockSyncNow).toHaveBeenCalledTimes(1);
  expect(mockRefresh).toHaveBeenCalledTimes(1);
  expect(mockRefresh.mock.invocationCallOrder[0]).toBeLessThan(
    mockToast.success.mock.invocationCallOrder[0]!,
  );
  expect(mockToast.success).toHaveBeenCalledWith(mockEn['cloud.syncCompleted']);
  expect(latest.refreshing).toBe(false);
});

test.each([
  ['paused', mockEn['cloud.resumeSyncToSyncNow']],
  ['warning', mockEn['cloud.fixTheProblemAboveToSyncNow']],
] as const)('a %s backup explains why instead of syncing', async (status, message) => {
  mockSnapshot = { configured: true, status };
  render();
  // Checked before the pull's promises settle: the spinner never comes up.
  act(() => latest.onRefresh());
  expect(latest.refreshing).toBe(false);
  expect(mockSyncNow).not.toHaveBeenCalled();
  expect(mockToast.info).toHaveBeenCalledWith(message);
});

test('failures use the cloud failure copy; a cancelled pass is not a failure', async () => {
  await pullAndSettle(() => Promise.reject(new CloudSyncActionError('offline')));
  expect(mockToast.error).toHaveBeenLastCalledWith(
    mockEn['cloud.noInternetConnectionYourChangesRemainSafelyQueued'],
  );

  await pullAndSettle(() => Promise.reject(new Error('boom')));
  expect(mockToast.error).toHaveBeenLastCalledWith(
    mockEn['cloud.cloudBackupCouldNotBeUpdated'],
  );

  await pullAndSettle(async () => false);
  expect(mockToast.error).toHaveBeenLastCalledWith(
    mockEn['cloud.cloudBackupCouldNotBeUpdated'],
  );

  mockToast.error.mockClear();
  await pullAndSettle(() => Promise.reject(new SyncCancelledError()));
  expect(mockToast.error).not.toHaveBeenCalled();
  expect(mockToast.success).not.toHaveBeenCalled();
});

test('a sync already running is not started again', async () => {
  mockSnapshot = { configured: true, status: 'syncing' };
  render();
  act(() => latest.onRefresh());
  expect(latest.refreshing).toBe(false);
  expect(mockSyncNow).not.toHaveBeenCalled();
});

test('the spinner lets go after a few seconds while a long sync continues', async () => {
  jest.useFakeTimers();
  const sync = deferred();
  mockSyncNow.mockReturnValueOnce(sync.promise);
  render();
  act(() => latest.onRefresh());
  expect(latest.refreshing).toBe(true);
  act(() => jest.advanceTimersByTime(PULL_SPINNER_MAX_MS));
  expect(latest.refreshing).toBe(false);

  // A second pull during the same sync does not start another, or a spinner.
  act(() => latest.onRefresh());
  expect(latest.refreshing).toBe(false);
  expect(mockSyncNow).toHaveBeenCalledTimes(1);

  await act(async () => sync.resolve(true));
  expect(mockToast.success).toHaveBeenCalledTimes(1);
});

test('the spinner lets go as soon as a quick sync finishes', async () => {
  jest.useFakeTimers();
  const sync = deferred();
  mockSyncNow.mockReturnValueOnce(sync.promise);
  render();
  act(() => latest.onRefresh());
  act(() => jest.advanceTimersByTime(500));
  expect(latest.refreshing).toBe(true);
  await act(async () => sync.resolve(true));
  expect(latest.refreshing).toBe(false);
});

test('a second pull while the spinner is up leaves the first one alone', async () => {
  jest.useFakeTimers();
  const sync = deferred();
  mockSyncNow.mockReturnValueOnce(sync.promise);
  render();
  act(() => latest.onRefresh());
  await act(async () => latest.onRefresh());
  expect(latest.refreshing).toBe(true);
  expect(mockSyncNow).toHaveBeenCalledTimes(1);
  act(() => jest.advanceTimersByTime(PULL_SPINNER_MAX_MS));
  expect(latest.refreshing).toBe(false);
  await act(async () => sync.resolve(true));
});

test('leaving Home during a sync clears the timer and still reports the result', async () => {
  jest.useFakeTimers();
  const sync = deferred();
  mockSyncNow.mockReturnValueOnce(sync.promise);
  render();
  act(() => latest.onRefresh());
  act(() => root.unmount());
  expect(jest.getTimerCount()).toBe(0);
  await act(async () => sync.resolve(true));
  expect(mockToast.success).toHaveBeenCalledWith(mockEn['cloud.syncCompleted']);
});

test('coming back to Home during a pull sync does not start a second one', async () => {
  const sync = deferred();
  mockSyncNow.mockReturnValueOnce(sync.promise);
  render();
  act(() => latest.onRefresh());
  render(); // Home remounts, for example after Search; the status still reads synced.
  await act(async () => latest.onRefresh());
  expect(mockSyncNow).toHaveBeenCalledTimes(1);
  await act(async () => sync.resolve(true));
  await pullAndSettle(async () => true);
  expect(mockSyncNow).toHaveBeenCalledTimes(2);
});
