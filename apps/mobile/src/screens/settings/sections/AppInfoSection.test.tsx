import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { en as mockEn } from '~/lib/i18n/translations/en';
import { useStoreUpdateStore } from '~/lib/storeUpdateState';
import type { StoreUpdatePrompt } from '~/lib/storeUpdate';
import { AppInfoSection } from './AppInfoSection';

const mockToast = { success: jest.fn(), error: jest.fn(), info: jest.fn() };
jest.mock('~/components/ui/toast', () => ({
  get toast() {
    return mockToast;
  },
}));

let mockOta: () => Promise<string> = async () => 'current';
let mockUpdatePending = false;
jest.mock('~/lib/appUpdates', () => ({
  checkForAppUpdate: () => mockOta(),
  restartToApplyAppUpdate: jest.fn(),
  useAppUpdates: () => ({
    isChecking: false,
    isDownloading: false,
    isUpdatePending: mockUpdatePending,
  }),
}));

let mockStore: StoreUpdatePrompt | null = null;
const mockFindStoreUpdate = jest.fn();
jest.mock('~/lib/storeUpdate', () => ({
  findStoreUpdate: (options: unknown) => mockFindStoreUpdate(options),
}));

const mockOpenURL = jest.fn(async (_url: string) => {});
jest.mock('react-native', () => ({
  Linking: { openURL: (url: string) => mockOpenURL(url) },
  View: 'View',
}));
jest.mock('expo-router', () => ({ useRouter: () => ({ dismissTo: jest.fn() }) }));
jest.mock('expo-constants', () => ({ expoConfig: { version: '2.0.0', extra: {} } }));
jest.mock('expo-application', () => ({
  nativeApplicationVersion: '2.0.0',
  nativeBuildVersion: '1',
}));
jest.mock('expo-updates', () => ({}));
jest.mock('lucide-react-native', () => new Proxy({}, { get: () => 'LucideIcon' }));
jest.mock('~/lib/i18n', () => ({
  useTranslation: () => ({
    t: (key: keyof typeof mockEn) => mockEn[key],
    locale: 'en',
    isRTL: false,
  }),
}));
jest.mock('~/lib/settings', () => ({
  useSettingsStore: () => ({
    analyticsEnabled: false,
    setAnalyticsEnabled: jest.fn(),
    lastUpdateCheckAt: null,
    setLastUpdateCheckAt: jest.fn(),
  }),
}));
jest.mock('~/lib/sharing/share-app', () => ({ shareTackbok: jest.fn() }));
jest.mock('~/lib/versionLabel', () => ({ formatVersionLabel: () => '2.0.0 (1)' }));
jest.mock('~/components/ui/text', () => ({ Text: 'Text' }));
jest.mock('~/components/ui/button', () => ({ Button: 'Button' }));
jest.mock('~/components/ui/alert-dialog', () => ({
  AlertDialog: 'AlertDialog',
  AlertDialogAction: 'AlertDialogAction',
  AlertDialogCancel: 'AlertDialogCancel',
  AlertDialogContent: 'AlertDialogContent',
  AlertDialogDescription: 'AlertDialogDescription',
  AlertDialogFooter: 'AlertDialogFooter',
  AlertDialogHeader: 'AlertDialogHeader',
  AlertDialogTitle: 'AlertDialogTitle',
}));
jest.mock('../SettingsSection', () => ({
  SettingsSection: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock('~/components/SettingsRow', () => ({ SettingsRow: 'SettingsRow' }));

const storeUpdate: StoreUpdatePrompt = {
  latest: '2.0.1',
  storeUrl: 'https://apps.apple.com/us/app/tackbok-gratitude-journal/id6757330507',
  required: false,
};

let mounted: ReactTestRenderer | undefined;
afterEach(() => {
  act(() => mounted?.unmount());
  mounted = undefined;
});

function render() {
  act(() => {
    mounted = create(<AppInfoSection />);
  });
  return mounted!;
}

const labels = (renderer: ReactTestRenderer) =>
  renderer.root.findAllByType('SettingsRow' as never).map((row) => row.props.label);

const checkRow = (renderer: ReactTestRenderer) =>
  renderer.root
    .findAllByType('SettingsRow' as never)
    .find((row) => row.props.label === mockEn['appInfo.checkForUpdates'])!;

/** The trailing button's text, if the check row has one. */
function rowAction(renderer: ReactTestRenderer): string | undefined {
  const action = checkRow(renderer).props.trailingAction as React.ReactElement<{
    children: React.ReactElement<{ children: string }>;
  }>;
  return action?.props.children.props.children;
}

async function pressCheck(renderer: ReactTestRenderer) {
  await act(async () => {
    await checkRow(renderer).props.onPress();
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockOta = async () => 'current';
  mockUpdatePending = false;
  mockStore = null;
  mockFindStoreUpdate.mockImplementation(async () => {
    useStoreUpdateStore.setState({ available: mockStore });
    return mockStore;
  });
  useStoreUpdateStore.setState({ available: null });
});

test('lists version and updates first, then share and analytics', () => {
  expect(labels(render())).toEqual([
    mockEn['appInfo.version'],
    mockEn['appInfo.checkForUpdates'],
    mockEn['appInfo.shareTackbok'],
    mockEn['appInfo.analytics'],
    mockEn['appInfo.faq'],
    mockEn['appInfo.termsConditions'],
    mockEn['appInfo.privacyPolicy'],
    mockEn['onboarding.replayOnboarding'],
  ]);
});

test('a downloaded OTA puts Restart in the check row', () => {
  mockUpdatePending = true;
  expect(rowAction(render())).toBe(mockEn['appInfo.restart']);
});

test('a store update wins over a downloaded OTA', () => {
  mockUpdatePending = true;
  useStoreUpdateStore.setState({ available: storeUpdate });
  const renderer = render();
  expect(rowAction(renderer)).toBe(mockEn['storeUpdate.update']);
  checkRow(renderer).props.trailingAction.props.onPress();
  expect(mockOpenURL).toHaveBeenCalledWith(storeUpdate.storeUrl);
});

test('the manual check asks the store afresh and offers its update', async () => {
  mockStore = storeUpdate;
  mockOta = async () => 'downloaded';
  const renderer = render();
  expect(rowAction(renderer)).toBeUndefined();
  await pressCheck(renderer);
  expect(mockFindStoreUpdate).toHaveBeenCalledWith({ refresh: true });
  expect(mockToast.info).toHaveBeenCalledWith(
    mockEn['storeUpdate.title'],
    expect.objectContaining({
      action: expect.objectContaining({ label: mockEn['storeUpdate.update'] }),
    }),
  );
  expect(mockToast.success).not.toHaveBeenCalled();
  expect(rowAction(renderer)).toBe(mockEn['storeUpdate.update']);
});

test('without a store update, the OTA result is reported as before', async () => {
  const renderer = render();
  await pressCheck(renderer);
  expect(mockToast.success).toHaveBeenCalledWith(
    mockEn['appInfo.youAlreadyHaveTheLatestVersion'],
  );

  mockOta = async () => 'downloaded';
  await pressCheck(renderer);
  expect(mockToast.success).toHaveBeenLastCalledWith(
    mockEn['appInfo.updateDownloadedRestartToApplyIt'],
    expect.anything(),
  );

  mockOta = async () => Promise.reject(new Error('offline'));
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  await pressCheck(renderer);
  expect(mockToast.error).toHaveBeenCalledWith(mockEn['appInfo.unableToUpdate']);
});
