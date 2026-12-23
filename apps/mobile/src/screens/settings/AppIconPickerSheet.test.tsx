import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { en as mockEn } from '~/lib/i18n/translations/en';
import { useAppIconStore } from '~/lib/appIcon';
import { AppIconPickerSheet, getAppIconLabel } from './AppIconPickerSheet';

type AlertButton = { text: string; style?: string; onPress?: () => void };
type AlertArgs = [string, string, AlertButton[], { cancelable?: boolean }?];
const mockAlert = jest.fn<void, AlertArgs>();

const mockTrack = jest.fn();
jest.mock('~/lib/newFeatures', () => ({
  markFeatureUsed: jest.fn(),
  markNewDotSeen: jest.fn(),
  useNewDot: () => false,
}));
jest.mock('~/lib/analytics', () => ({
  track: (...args: unknown[]) => mockTrack(...args),
}));
let mockBodyFontSize = 'default';
jest.mock('~/lib/settings', () => ({
  useSettingsStore: (select: (state: { bodyFontSize: string }) => unknown) =>
    select({ bodyFontSize: mockBodyFontSize }),
}));
let mockFontScale = 1;
// Android by default; the iOS test switches it to a platform that keeps the app open.
let mockClosesApp = true;
jest.mock('~/lib/appIcon', () => {
  const actual = jest.requireActual('~/lib/appIcon');
  // A getter, defined after copying: Babel's spread helper would read it once.
  return Object.defineProperty({ ...actual }, 'appIconChangeClosesApp', {
    get: () => mockClosesApp,
  });
});
jest.mock('react-native', () => ({
  Alert: { alert: (...args: AlertArgs) => mockAlert(...args) },
  Platform: { OS: 'android' },
  Image: 'Image',
  ScrollView: 'ScrollView',
  useWindowDimensions: () => ({ fontScale: mockFontScale }),
  View: 'View',
}));
// A beta Android binary that registered the Classic alternate.
jest.mock('expo', () => ({
  requireOptionalNativeModule: () => ({
    registeredIcons: [
      'Sage',
      'Midnight',
      'Ocean',
      'Terracotta',
      'Rose',
      'Plum',
      'Blueprint',
      'Christmas',
      'KitchenWiz',
      'Classic',
    ],
  }),
}));
jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { extra: { appVariant: 'beta' } } },
}));
jest.mock('@lodev09/react-native-true-sheet', () => ({
  TrueSheet: Object.assign(({ children }: { children: React.ReactNode }) => children, {
    dismiss: jest.fn(),
  }),
}));
jest.mock('lucide-react-native', () => new Proxy({}, { get: () => 'LucideIcon' }));
jest.mock('uniwind', () => ({ useCSSVariable: () => ['#fff', '8', '#999'] }));
jest.mock('~/components/ui/icon', () => ({ Icon: 'Icon' }));
jest.mock('~/components/ui/text', () => ({ Text: 'Text' }));
jest.mock('~/components/ui/button', () => ({ Button: 'Button' }));
jest.mock('~/lib/i18n', () => ({
  useTranslation: () => ({ t: (key: keyof typeof mockEn) => mockEn[key] }),
}));

let renderer: ReactTestRenderer | undefined;
const setIcon = jest.fn<Promise<void>, [string]>(async () => undefined);

beforeEach(() => {
  mockAlert.mockReset();
  setIcon.mockClear();
  mockTrack.mockClear();
  mockClosesApp = true;
  mockFontScale = 1;
  mockBodyFontSize = 'default';
  useAppIconStore.setState({ current: 'Blueprint', isChanging: false, setIcon });
});

afterEach(() => {
  act(() => renderer?.unmount());
  renderer = undefined;
});

function render() {
  act(() => {
    renderer = create(<AppIconPickerSheet />);
  });
  return renderer!.root.findAll(
    (node) =>
      (node.type as unknown) === 'Button' && node.props.accessibilityRole === 'radio',
  );
}

function press(label: string) {
  const radio = render().find((node) => node.props.accessibilityLabel === label)!;
  act(() => radio.props.onPress());
}

test('beta offers every icon and selects its Blueprint default', () => {
  const radios = render();

  expect(radios.map((node) => node.props.accessibilityLabel)).toEqual([
    'Classic',
    'Sage',
    'Midnight',
    'Ocean',
    'Terracotta',
    'Rose',
    'Plum',
    'Blueprint',
    'Christmas',
    'KitchenWiz',
  ]);
  expect(
    radios
      .filter((node) => node.props.accessibilityState.checked)
      .map((node) => node.props.accessibilityLabel),
  ).toEqual(['Blueprint']);
  expect(getAppIconLabel('Classic')).toBe('Classic');
});

test.each([
  ['the default text size', 1, 'default', false],
  ['large system text', 1.35, 'default', true],
  ["the app's Large text", 1, 'large', true],
])(
  'names shrink to fit only with large text: %s',
  (_case, fontScale, bodyFontSize, shrinks) => {
    mockFontScale = fontScale;
    mockBodyFontSize = bodyFontSize;
    for (const radio of render()) {
      const label = radio.find((node) => (node.type as unknown) === 'Text');
      expect(label.props.adjustsFontSizeToFit).toBe(shrinks);
    }
  },
);

test('Android asks before closing the app to change the icon', () => {
  press('Ocean');

  expect(setIcon).not.toHaveBeenCalled();
  const [title, message, buttons, options] = mockAlert.mock.calls[0];
  // Back and a tap outside dismiss it without a change.
  expect(options).toEqual({ cancelable: true });
  expect(title).toBe(mockEn['appearance.changeAppIconTitle']);
  expect(message).toBe(mockEn['appearance.changeAppIconMessage']);
  expect(buttons.map((button) => button.text)).toEqual([
    mockEn['common.cancel'],
    mockEn['appearance.changeIcon'],
  ]);

  // Cancel has no handler, so nothing changes.
  expect(buttons[0].style).toBe('cancel');
  expect(buttons[0].onPress).toBeUndefined();
  expect(mockTrack).not.toHaveBeenCalled();
  act(() => buttons[1].onPress!());
  expect(setIcon).toHaveBeenCalledWith('Ocean');
  // Before the change, which closes the app on Android.
  expect(mockTrack).toHaveBeenCalledWith('app_icon_changed', { icon: 'Ocean' });
});

test('tapping the selected icon changes nothing', () => {
  press('Blueprint');

  expect(mockAlert).not.toHaveBeenCalled();
  expect(setIcon).not.toHaveBeenCalled();
  expect(mockTrack).not.toHaveBeenCalled();
});

test('where the app stays open, only an icon change that took effect is counted', async () => {
  mockClosesApp = false;
  // The OS refuses: the store refreshes back to the old icon.
  press('Ocean');
  await act(async () => {});
  expect(mockAlert).not.toHaveBeenCalled();
  expect(setIcon).toHaveBeenCalledWith('Ocean');
  expect(mockTrack).not.toHaveBeenCalled();

  setIcon.mockImplementationOnce(async (name) => {
    useAppIconStore.setState({ current: name as 'Sage' });
  });
  press('Sage');
  await act(async () => {});
  expect(mockTrack).toHaveBeenCalledWith('app_icon_changed', { icon: 'Sage' });
});
