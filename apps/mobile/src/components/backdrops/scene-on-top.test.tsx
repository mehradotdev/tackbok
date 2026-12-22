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
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ left: 0, right: 0 }),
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

// Focus as expo-router reports it: its hook skips its first pass, so a pushed
// screen's effect runs after the screen under it has blurred. The scene mustn't
// depend on that order, so the tests also run with it reversed.
let mockFocusFirst = false;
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
      if (mockFocusFirst && mockFocused === name) onFocus(true);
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

const REVEAL_MS = 700;
const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms));

describe.each([
  ['after', false],
  ['before', true],
])('with the new screen focused %s the old one blurs', (_, focusFirst) => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockFocusFirst = focusFirst;
    mockFocused = '';
    go(['home']);
  });
  afterEach(() => {
    act(() => root.unmount());
    root = undefined as never;
    expect(isSceneOnTop()).toBe(false);
    jest.useRealTimers();
  });

  it('skips the reveal from Home to an entry, and through a date to an entry', () => {
    wait(REVEAL_MS);
    push('entry');
    expect(reveals('entry')).toBe(false);
    pop();
    push('date');
    expect(reveals('date')).toBe(false);
    push('entry');
    expect(reveals('entry')).toBe(false);
  });

  it.each(['insights', 'otherVersions'])('reveals an entry opened from %s', (screen) => {
    wait(REVEAL_MS);
    push(screen);
    push('entry');
    expect(reveals('entry')).toBe(true);
  });

  it('skips the reveal again as soon as Home is back', () => {
    wait(REVEAL_MS);
    push('insights');
    pop();
    push('entry');
    expect(reveals('entry')).toBe(false);
  });

  it("reveals an entry opened before Home's own scene has shown", () => {
    wait(REVEAL_MS - 1);
    push('entry');
    expect(reveals('entry')).toBe(true);
    // Home blurred first, so its pending mark must not land on this screen.
    pop();
    push('insights');
    wait(REVEAL_MS);
    expect(isSceneOnTop()).toBe(false);
  });

  it('reveals an entry opened before a revealed date has shown', () => {
    wait(REVEAL_MS);
    push('insights');
    push('date');
    expect(reveals('date')).toBe(true);
    push('entry');
    expect(reveals('entry')).toBe(true);
  });
});
