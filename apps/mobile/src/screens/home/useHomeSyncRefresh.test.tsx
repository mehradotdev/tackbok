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
jest.mock('~/lib/cloudSync/ui', () => ({
  CloudSyncActionError: class CloudSyncActionError extends Error {
    category: string;
    constructor(category: string) {
      super(category);
      this.category = category;
    }
  },
  syncNow: () => mockSyncNow(),
  useCloudSyncSnapshot: () => ({ snapshot: mockSnapshot }),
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
  await act(async () => latest!.onRefresh());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useRealTimers();
  mockSnapshot = { configured: true, status: 'synced' };
});
afterEach(() => act(() => root?.unmount()));

test('offers no pull to refresh without a connected cloud backup', () => {
  mockSnapshot = { configured: false, status: 'off' };
  render();
  expect(latest).toBeNull();
});

test('a pull runs Sync now and reports success', async () => {
  await pullAndSettle(async () => true);
  expect(mockSyncNow).toHaveBeenCalledTimes(1);
  expect(mockToast.success).toHaveBeenCalledWith(mockEn['cloud.syncCompleted']);
  expect(latest!.refreshing).toBe(false);
});

test.each([
  ['paused', mockEn['cloud.resumeSyncToSyncNow']],
  ['warning', mockEn['cloud.fixTheProblemAboveToSyncNow']],
] as const)('a %s backup explains why instead of syncing', async (status, message) => {
  mockSnapshot = { configured: true, status };
  render();
  await act(async () => latest!.onRefresh());
  expect(mockSyncNow).not.toHaveBeenCalled();
  expect(mockToast.info).toHaveBeenCalledWith(message);
  expect(latest!.refreshing).toBe(false);
});

test('failures use the cloud failure copy; a cancelled pass is not a failure', async () => {
  await pullAndSettle(() => Promise.reject(new CloudSyncActionError('offline')));
  expect(mockToast.error).toHaveBeenLastCalledWith(
    mockEn['cloud.noInternetConnectionYourChangesRemainSafelyQueued'],
  );
  act(() => root.unmount());

  await pullAndSettle(() => Promise.reject(new Error('boom')));
  expect(mockToast.error).toHaveBeenLastCalledWith(
    mockEn['cloud.cloudBackupCouldNotBeUpdated'],
  );
  act(() => root.unmount());

  mockToast.error.mockClear();
  await pullAndSettle(() => Promise.reject(new SyncCancelledError()));
  expect(mockToast.error).not.toHaveBeenCalled();
  expect(mockToast.success).not.toHaveBeenCalled();
});

test('a sync already running is not started again', async () => {
  mockSnapshot = { configured: true, status: 'syncing' };
  render();
  await act(async () => latest!.onRefresh());
  expect(mockSyncNow).not.toHaveBeenCalled();
  expect(latest!.refreshing).toBe(false);
});

test('the spinner lets go after a few seconds while a long sync continues', async () => {
  jest.useFakeTimers();
  const sync = deferred();
  mockSyncNow.mockReturnValueOnce(sync.promise);
  render();
  act(() => latest!.onRefresh());
  expect(latest!.refreshing).toBe(true);
  act(() => jest.advanceTimersByTime(PULL_SPINNER_MAX_MS));
  expect(latest!.refreshing).toBe(false);

  // A second pull during the same sync does not start another.
  await act(async () => latest!.onRefresh());
  expect(mockSyncNow).toHaveBeenCalledTimes(1);
  expect(latest!.refreshing).toBe(false);

  await act(async () => sync.resolve(true));
  expect(mockToast.success).toHaveBeenCalledTimes(1);
});
