import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { en as mockEn } from '~/lib/i18n/translations/en';
import { THEMES } from '~/lib/theme/themes';
import { NEW_THEMES } from '~/lib/theme/newThemes';
import { ThemePickerSheet } from './ThemePickerSheet';

const mockSettings = {
  theme: 'bea',
  festiveTouchesEnabled: true,
  setTheme: jest.fn(),
  setShowTimelineBorders: jest.fn(),
};
jest.mock('~/lib/settings', () => ({
  useSettingsStore: Object.assign(
    (select: (state: typeof mockSettings) => unknown) => select(mockSettings),
    { getState: () => mockSettings },
  ),
}));
let mockVersion = '2.0.0';
jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    get expoConfig() {
      return { version: mockVersion };
    },
  },
}));
const mockTrack = jest.fn();
jest.mock('~/lib/analytics', () => ({
  track: (...args: unknown[]) => mockTrack(...args),
}));
jest.mock('~/lib/newFeatures', () => ({ markFeatureUsed: jest.fn() }));
jest.mock('react-native', () => ({ ScrollView: 'ScrollView', View: 'View' }));
jest.mock('@lodev09/react-native-true-sheet', () => ({
  TrueSheet: Object.assign(({ children }: { children: React.ReactNode }) => children, {
    dismiss: jest.fn(),
  }),
}));
jest.mock('uniwind', () => ({
  ScopedTheme: ({ children }: { children: React.ReactNode }) => children,
  useCSSVariable: () => ['#fff', '8', '#999'],
}));
jest.mock('~/lib/theme/typography', () => ({
  getThemeDefaultTitleFontId: () => 'figtree',
  getTitleFont: () => ({ fontFamily: 'Figtree' }),
}));
jest.mock('lucide-react-native', () => new Proxy({}, { get: () => 'LucideIcon' }));
jest.mock('~/components/ui/icon', () => ({ Icon: 'Icon' }));
jest.mock('~/components/ui/text', () => ({ Text: 'Text' }));
jest.mock('~/components/ui/button', () => ({ Button: 'Button' }));
jest.mock('~/components/ui/badge', () => ({ Badge: 'Badge' }));
jest.mock('~/components/TackbokLogo', () => ({ TackbokLogo: 'TackbokLogo' }));
jest.mock('~/components/backdrops/ThemeBackdrop', () => ({ BACKDROPS: {} }));
jest.mock('~/lib/i18n', () => ({
  useTranslation: () => ({ t: (key: keyof typeof mockEn) => mockEn[key] }),
}));

let renderer: ReactTestRenderer | undefined;

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 6, 15) });
  mockVersion = '2.0.0';
  mockSettings.theme = 'bea';
  mockSettings.festiveTouchesEnabled = true;
  mockTrack.mockClear();
});

afterEach(() => {
  act(() => renderer?.unmount());
  renderer = undefined;
  jest.useRealTimers();
});

/** Headings and radio labels in render order. */
function render() {
  act(() => {
    renderer = create(<ThemePickerSheet />);
  });
  const nodes = renderer!.root.findAll(
    (node) =>
      typeof node.type === 'string' &&
      (node.props.role === 'heading' || node.props.role === 'radio'),
  );
  const outline = nodes.map((node) =>
    node.props.role === 'heading'
      ? `# ${node.props.children}`
      : String(node.props.accessibilityLabel),
  );
  const checked = nodes
    .filter((node) => node.props.accessibilityState?.checked)
    .map((node) => node.props.accessibilityLabel);
  return { nodes, outline, checked };
}

const names = (ids: readonly string[]) =>
  ids.map((id) => THEMES.find((theme) => theme.id === id)!.name);

test('opens with the new themes, then the rest, each once', () => {
  const { outline, checked } = render();
  const newNames = names(
    THEMES.map((t) => t.id).filter((id) => NEW_THEMES.ids.includes(id)),
  );
  const otherNames = names(
    THEMES.map((t) => t.id).filter((id) => !NEW_THEMES.ids.includes(id)),
  );

  expect(outline).toEqual([
    `# ${mockEn['appearance.selectATheme']}`,
    `# ${mockEn['appearance.newThemes']}`,
    ...newNames,
    `# ${mockEn['appearance.moreThemes']}`,
    ...otherNames,
  ]);
  expect(checked).toEqual(['Bea']);
});

test('shows one flat list once the release has moved on', () => {
  mockVersion = '2.1.0';
  const { outline } = render();

  expect(outline).toEqual([
    `# ${mockEn['appearance.selectATheme']}`,
    ...THEMES.map((theme) => theme.name),
  ]);
});

test('leads with the festive themes in December unless festive touches are off', () => {
  jest.setSystemTime(new Date(2026, 11, 20));
  expect(render().outline.slice(2, 4)).toEqual(names(['christmas', 'new-year']));

  act(() => renderer?.unmount());
  mockSettings.festiveTouchesEnabled = false;
  expect(render().outline.slice(2, 4)).not.toEqual(names(['christmas', 'new-year']));
});

test('selecting a card applies the theme and its timeline borders', () => {
  const { nodes } = render();
  const kristen = THEMES.find((theme) => theme.id === 'kristen')!;
  const card = nodes.find((node) => node.props.accessibilityLabel === kristen.name)!;
  act(() => card.props.onPress());

  expect(mockSettings.setTheme).toHaveBeenCalledWith('kristen');
  expect(mockSettings.setShowTimelineBorders).toHaveBeenCalledWith(
    kristen.enableTimelineBorders,
  );
  expect(mockTrack).toHaveBeenCalledWith('theme_changed', { theme: 'kristen' });
});
