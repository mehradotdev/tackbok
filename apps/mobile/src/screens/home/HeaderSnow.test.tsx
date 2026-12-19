/* eslint-disable @typescript-eslint/no-require-imports */
import type { ReactTestRenderer } from 'react-test-renderer';

// Home's focus, driven by the tests; the real hook also runs on AppState.
const mockFocus = { active: true, listeners: new Set<(active: boolean) => void>() };
jest.mock('~/components/backdrops/scene-kit', () => {
  const { useEffect, useState } = require('react');
  return {
    useWhileFocused: (onChange: (active: boolean) => (() => void) | void) => {
      const [active, setActive] = useState(mockFocus.active);
      useEffect(() => {
        mockFocus.listeners.add(setActive);
        return () => {
          mockFocus.listeners.delete(setActive);
        };
      }, []);
      useEffect(() => {
        const cleanup = onChange(active);
        return () => cleanup?.();
      }, [onChange, active]);
    },
  };
});
const mockClock = { time: { value: 0 }, setRunning: jest.fn(), reset: jest.fn() };
jest.mock('~/hooks/useFrameClock', () => ({ useFrameClock: () => mockClock }));
let mockSettle: ((done: boolean, wasDone: boolean | null) => void) | null = null;
jest.mock('react-native-reanimated', () => ({
  useAnimatedReaction: (_: unknown, react: typeof mockSettle) => {
    mockSettle = react;
  },
  useDerivedValue: () => ({ value: null }),
  useReducedMotion: () => false,
}));
jest.mock('./TitleHat', () => ({ useShowsTitleHat: () => true }));
jest.mock('react-native-worklets', () => ({
  scheduleOnRN: (fn: () => void) => fn(),
}));
jest.mock('react-native-skia', () => ({
  Canvas: 'Canvas',
  Picture: 'Picture',
  createPicture: jest.fn(),
  StrokeCap: { Round: 1 },
  Skia: {
    Color: (color: string) => color,
    Paint: () => ({ setAntiAlias: jest.fn(), setColor: jest.fn() }),
    PathBuilder: {
      Make: () => ({ moveTo: jest.fn(), lineTo: jest.fn(), build: () => ({}) }),
    },
    Path: { Stroke: () => ({}) },
  },
}));
let mockAppState: ((state: string) => void) | null = null;
jest.mock('react-native', () => ({
  View: 'View',
  StyleSheet: { create: <T,>(styles: T) => styles, absoluteFill: {} },
  AppState: {
    addEventListener: (_: string, listener: (state: string) => void) => {
      mockAppState = listener;
      return { remove: () => {} };
    },
  },
}));
jest.mock('react-native-svg', () => ({ __esModule: true, default: 'Svg', Path: 'Path' }));
let mockRTL = false;
jest.mock('~/lib/i18n', () => ({ useTranslation: () => ({ isRTL: mockRTL }) }));
jest.mock('~/lib/splash', () => {
  const { create } = require('zustand');
  const mockSplash = create(() => ({ uncovered: false }));
  return {
    mockSplash,
    useSplashUncovered: () => mockSplash((s: { uncovered: boolean }) => s.uncovered),
  };
});
jest.mock('~/lib/settings', () => {
  const { create } = require('zustand');
  return { useSettingsStore: create(() => ({ biometricUnlockEnabled: false })) };
});
jest.mock('~/lib/appLock', () => {
  const { create } = require('zustand');
  return { useAppLockStore: create(() => ({ isLocked: null })) };
});
jest.mock('~/lib/externalAuthentication', () => {
  const { create } = require('zustand');
  return { useExternalAuthentication: create(() => ({ active: false })) };
});

const React = require('react');
const { act, create } = require('react-test-renderer');
const { HeaderSnowfall, SnowLedge } = require('./HeaderSnow');
const { mockSplash } = require('~/lib/splash');
const { useSettingsStore } = require('~/lib/settings');
const { useAppLockStore } = require('~/lib/appLock');
const { useExternalAuthentication } = require('~/lib/externalAuthentication');
const { SNOW_AWAY_MS, snowCue } = require('./header-winter');

let root: ReactTestRenderer | null = null;

function mount() {
  act(() => {
    root = create(React.createElement(HeaderSnowfall));
  });
  // The snow only draws once the header has a size.
  act(() => {
    root!.root
      .findByProps({ pointerEvents: 'none' })
      .props.onLayout({ nativeEvent: { layout: { width: 400, height: 120 } } });
  });
}

const snowing = () =>
  root!.root.findAll((node) => String(node.type) === 'Canvas').length > 0;
const setFocus = (active: boolean) =>
  act(() => {
    mockFocus.active = active;
    mockFocus.listeners.forEach((listener) => listener(active));
  });
const lastRunning = () => mockClock.setRunning.mock.calls.at(-1)?.[0];

beforeEach(() => {
  jest.spyOn(Date, 'now').mockReturnValue(0);
  mockFocus.active = true;
  mockClock.setRunning.mockClear();
  mockClock.reset.mockClear();
  mockSplash.setState({ uncovered: true });
  useSettingsStore.setState({ biometricUnlockEnabled: false });
  useAppLockStore.setState({ isLocked: null });
  useExternalAuthentication.setState({ active: false });
  mockRTL = false;
  // A fresh launch: the module-level cue is armed again.
  snowCue.left(false);
  (Date.now as jest.Mock).mockReturnValue(SNOW_AWAY_MS);
  snowCue.returned();
  (Date.now as jest.Mock).mockReturnValue(0);
});

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  jest.restoreAllMocks();
});

test('waits for the launch animation, then snows once and settles', () => {
  mockSplash.setState({ uncovered: false });
  mount();
  expect(snowing()).toBe(false);
  expect(mockClock.setRunning).not.toHaveBeenCalledWith(true);

  act(() => mockSplash.setState({ uncovered: true }));
  expect(mockClock.reset).toHaveBeenCalledTimes(1);
  expect(snowing()).toBe(true);
  expect(lastRunning()).toBe(true);

  act(() => mockSettle!(true, false));
  expect(snowing()).toBe(false);
  expect(lastRunning()).toBe(false);
});

test('does not snow again when Home regains focus', () => {
  mount();
  act(() => mockSettle!(true, false));
  setFocus(false);
  setFocus(true);
  expect(mockClock.reset).toHaveBeenCalledTimes(1);
  expect(snowing()).toBe(false);
  expect(lastRunning()).toBe(false);
});

test('a snowfall cut short by leaving Home carries on when it comes back', () => {
  mount();
  setFocus(false);
  expect(lastRunning()).toBe(false);
  setFocus(true);
  expect(lastRunning()).toBe(true);
  expect(mockClock.reset).toHaveBeenCalledTimes(1);
  expect(snowing()).toBe(true);
});

test('snows again after the app was away long enough, not after a short trip', () => {
  mount();
  act(() => mockSettle!(true, false));

  mockAppState!('background');
  setFocus(false);
  (Date.now as jest.Mock).mockReturnValue(SNOW_AWAY_MS - 1);
  mockAppState!('active');
  setFocus(true);
  expect(snowing()).toBe(false);

  mockAppState!('background');
  setFocus(false);
  (Date.now as jest.Mock).mockReturnValue(2 * SNOW_AWAY_MS);
  mockAppState!('active');
  setFocus(true);
  expect(mockClock.reset).toHaveBeenCalledTimes(2);
  expect(snowing()).toBe(true);
});

test('counts a trip away made while the snowfall is not mounted, as in search mode', () => {
  mount();
  act(() => mockSettle!(true, false));
  act(() => root!.unmount());
  root = null;

  mockAppState!('background');
  (Date.now as jest.Mock).mockReturnValue(SNOW_AWAY_MS);
  mockAppState!('active');
  mount();
  expect(snowing()).toBe(true);
});

test('waits for the app-lock cover to go', () => {
  useSettingsStore.setState({ biometricUnlockEnabled: true });
  useAppLockStore.setState({ isLocked: true });
  mount();
  expect(snowing()).toBe(false);
  expect(mockClock.reset).not.toHaveBeenCalled();

  act(() => useAppLockStore.setState({ isLocked: false }));
  expect(snowing()).toBe(true);
  expect(lastRunning()).toBe(true);
});

test('does not count time away in a sign-in or purchase flow', () => {
  mount();
  act(() => mockSettle!(true, false));
  setFocus(false);
  useExternalAuthentication.setState({ active: true });
  mockAppState!('background');
  (Date.now as jest.Mock).mockReturnValue(2 * SNOW_AWAY_MS);
  mockAppState!('active');
  useExternalAuthentication.setState({ active: false });
  setFocus(true);
  expect(snowing()).toBe(false);
});

describe('SnowLedge', () => {
  function renderLedge() {
    act(() => {
      root = create(React.createElement(SnowLedge));
    });
    const host = root!.root.findByProps({ pointerEvents: 'none' });
    expect(host.props.importantForAccessibility).toBe('no-hide-descendants');
    expect(root!.root.findAll((node) => String(node.type) === 'Svg')).toHaveLength(0);
    act(() =>
      host.props.onLayout({ nativeEvent: { layout: { width: 402, height: 0 } } }),
    );
    return root!.root.find((node) => String(node.type) === 'Svg');
  }
  const mirrored = (svg: { props: Record<string, unknown> }) =>
    [svg.props.style].flat(2).some((style) => JSON.stringify(style)?.includes('scaleX'));

  test('draws once it has a width, left to right', () => {
    const svg = renderLedge();
    expect(svg.props.width).toBe(402);
    expect(mirrored(svg)).toBe(false);
  });

  test('is mirrored in RTL, so the low snow stays under the avatar', () => {
    mockRTL = true;
    expect(mirrored(renderLedge())).toBe(true);
  });
});
