import React, { createContext } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { MatchedSceneBackdrop } from './MatchedSceneBackdrop';
import { isSceneOnTop } from './scene-on-top';
import { ThemeBackdrop } from './ThemeBackdrop';

jest.mock('react-native', () => ({
  View: 'View',
  Platform: { OS: 'android', Version: 34 },
  I18nManager: { isRTL: false, doLeftAndRightSwapInRTL: true },
  useWindowDimensions: () => ({ width: 400, height: 900 }),
  StyleSheet: { absoluteFill: {} },
}));
jest.mock('react-native-skia', () => ({ Skia: { gpu: { isAvailable: true } } }));
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: 'Revealed' },
  FadeIn: { delay: () => ({ duration: () => 'fade' }) },
  useReducedMotion: () => false,
}));
jest.mock('~/lib/settings', () => ({
  useSettingsStore: (select: (s: { theme: string }) => unknown) =>
    select({ theme: 'any' }),
}));
jest.mock('~/lib/theme/themes', () => ({
  getThemeConfig: () => ({ backdropId: 'christmas' }),
}));
jest.mock('./FestiveBackdrops', () => ({ ChristmasBackdrop: 'Scene' }));
jest.mock('./FriendBackdrops', () => ({}));
jest.mock('./CaminoBackdrop', () => ({}));
jest.mock('./BotanicalBackdrop', () => ({}));
jest.mock('./SkyBackdrop', () => ({}));
jest.mock('./PetBackdrop', () => ({}));

// Focus as the native stack reports it: a pushed screen is focused when it
// mounts, so its focus effect runs before the screen under it blurs.
const mockScreen = createContext('');
let mockFocused = '';
const mockListeners = new Map<string, Set<(focused: boolean) => void>>();
jest.mock('expo-router', () => ({
  useFocusEffect: (effect: () => void | (() => void)) => {
    const { useContext, useEffect } = jest.requireActual<typeof React>('react');
    const name = useContext(mockScreen);
    useEffect(() => {
      let isFocused = false;
      let cleanup: void | (() => void);
      const onFocus = (focused: boolean) => {
        // Already focused at mount: the event doesn't run the effect again.
        if (focused === isFocused) return;
        isFocused = focused;
        cleanup?.();
        cleanup = focused ? effect() : undefined;
      };
      if (mockFocused === name) onFocus(true);
      if (!mockListeners.has(name)) mockListeners.set(name, new Set());
      mockListeners.get(name)!.add(onFocus);
      return () => {
        cleanup?.();
        mockListeners.get(name)!.delete(onFocus);
      };
    }, [effect, name]);
  },
}));

const SCREENS: Record<string, React.ReactNode> = {
  home: <ThemeBackdrop celebrate underHeader surface />,
  insights: null,
  otherVersions: <ThemeBackdrop still />,
  date: <MatchedSceneBackdrop />,
  entry: <MatchedSceneBackdrop />,
};
let root: ReactTestRenderer;
let stack: string[];

function go(next: string[]) {
  const from = mockFocused;
  mockFocused = next[next.length - 1];
  stack = next;
  const tree = stack.map((name) => (
    <mockScreen.Provider key={name} value={name}>
      {React.createElement(name, null, SCREENS[name])}
    </mockScreen.Provider>
  ));
  act(() => {
    if (root) root.update(<>{tree}</>);
    else root = create(<>{tree}</>);
  });
  act(() => {
    mockListeners.get(from)?.forEach((listener) => listener(false));
    mockListeners.get(mockFocused)?.forEach((listener) => listener(true));
  });
}
const push = (name: string) => go([...stack, name]);
const pop = () => go(stack.slice(0, -1));
const reveals = (name: string) =>
  root.root.findByType(name as never).findAllByType('Revealed' as never).length > 0;

beforeEach(() => {
  mockFocused = '';
  go(['home']);
});
afterEach(() => {
  act(() => root.unmount());
  root = undefined as never;
  expect(isSceneOnTop()).toBe(false);
});

it('skips the reveal from Home to an entry, and through a date to an entry', () => {
  push('entry');
  expect(reveals('entry')).toBe(false);
  pop();
  push('date');
  expect(reveals('date')).toBe(false);
  push('entry');
  expect(reveals('entry')).toBe(false);
});

it.each(['insights', 'otherVersions'])('reveals an entry opened from %s', (screen) => {
  push(screen);
  push('entry');
  expect(reveals('entry')).toBe(true);
});

it('skips the reveal again once back on Home', () => {
  push('insights');
  pop();
  push('entry');
  expect(reveals('entry')).toBe(false);
});
