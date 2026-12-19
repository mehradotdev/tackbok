// checkForStoreUpdate reads the build at import, so each case loads it afresh.
const mockFetch = jest.fn(async () => ({
  status: 200,
  text: async () =>
    JSON.stringify({
      schema: 1,
      ios: {
        latest: '2.0.1',
        minimumSupported: '1.0.0',
        storeUrl: 'https://apps.apple.com/us/app/tackbok-gratitude-journal/id6757330507',
      },
    }),
}));

let mockNotNow: string | null = null;

function load(extra: Record<string, unknown>, native: string) {
  jest.resetModules();
  jest.doMock('~/lib/kvStorage', () => ({
    kvStorage: {
      getItem: async (key: string) =>
        key === 'store-update.not-now' ? mockNotNow : null,
      setItem: async () => {},
    },
  }));
  jest.doMock('~/lib/settings', () => ({ useSettingsStore: { getState: () => ({}) } }));
  jest.doMock('react-native', () => ({ Platform: { OS: 'ios' } }));
  // The JS bundle (an OTA update) can be newer than the installed app.
  jest.doMock('expo-constants', () => ({ expoConfig: { version: '9.9.9', extra } }));
  jest.doMock('expo-application', () => ({ nativeApplicationVersion: native }));
  /* eslint-disable @typescript-eslint/no-require-imports */
  return {
    ...(require('./storeUpdate') as typeof import('./storeUpdate')),
    ...(require('./storeUpdateState') as typeof import('./storeUpdateState')),
  };
  /* eslint-enable @typescript-eslint/no-require-imports */
}

beforeEach(() => {
  mockNotNow = null;
  mockFetch.mockClear();
  global.fetch = mockFetch as unknown as typeof fetch;
});

test('compares the installed app version, not the JS bundle version', async () => {
  const { checkForStoreUpdate } = load({}, '2.0.0');
  expect(await checkForStoreUpdate()).toMatchObject({ latest: '2.0.1' });
});

test('never checks on beta builds', async () => {
  const { checkForStoreUpdate } = load({ appVariant: 'beta' }, '2.0.0');
  expect(await checkForStoreUpdate()).toBeNull();
  expect(mockFetch).not.toHaveBeenCalled();
});

test('"Not now" quiets the opening prompt, not the update the card shows', async () => {
  mockNotNow = '2.0.1';
  const { checkForStoreUpdate, useStoreUpdateStore } = load({}, '2.0.0');
  expect(await checkForStoreUpdate()).toBeNull();
  expect(useStoreUpdateStore.getState().available).toMatchObject({ latest: '2.0.1' });
});

test('the card goes once the installed version catches up', async () => {
  const { findStoreUpdate, useStoreUpdateStore } = load({}, '2.0.1');
  useStoreUpdateStore.setState({
    available: { latest: '2.0.1', storeUrl: 'https://apps.apple.com/x', required: false },
  });
  expect(await findStoreUpdate({ refresh: true })).toBeNull();
  expect(useStoreUpdateStore.getState().available).toBeNull();
});

test('a slow launch check that finds an update still shows it after a failed manual check', async () => {
  const { findStoreUpdate, useStoreUpdateStore } = load({}, '2.0.0');
  let answerSlow: (value: Awaited<ReturnType<typeof mockFetch>>) => void = () => {};
  mockFetch.mockImplementationOnce(
    () => new Promise((resolve) => (answerSlow = resolve)),
  );
  const launch = findStoreUpdate();
  while (mockFetch.mock.calls.length === 0) await Promise.resolve();
  mockFetch.mockImplementationOnce(async () => Promise.reject(new Error('offline')));
  expect(await findStoreUpdate({ refresh: true })).toBeNull();
  answerSlow(await (mockFetch.getMockImplementation() as typeof mockFetch)());
  expect(await launch).toMatchObject({ latest: '2.0.1' });
  expect(useStoreUpdateStore.getState().available).toMatchObject({ latest: '2.0.1' });
});
