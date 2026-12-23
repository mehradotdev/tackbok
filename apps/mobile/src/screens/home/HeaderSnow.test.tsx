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
let mockInsets = { left: 0, right: 0 };
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => mockInsets,
}));
let mockCanDraw = true;
jest.mock('~/lib/skiaGpu', () => ({ useCanDrawSkia: () => mockCanDraw }));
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
const mockAppState = { listeners: new Set<(state: string) => void>() };
jest.mock('react-native', () => ({
  View: 'View',
  StyleSheet: { create: <T,>(styles: T) => styles, absoluteFill: {} },
  AppState: {
    addEventListener: (_: string, listener: (state: string) => void) => {
      mockAppState.listeners.add(listener);
      return { remove: () => mockAppState.listeners.delete(listener) };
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

const React = require('react');
const { act, create } = require('react-test-renderer');
const { HeaderSnowfall, SnowLedge } = require('./HeaderSnow');
const { mockSplash } = require('~/lib/splash');
const { useSettingsStore } = require('~/lib/settings');
const { useAppLockStore } = require('~/lib/appLock');
const { snowCue, useSnowOnReturn } = require('./header-winter');

let root: ReactTestRenderer | null = null;

// Home's navigation focus (useIsFocused), which app-state changes leave alone.
const mockNavigation = { listeners: new Set<(focused: boolean) => void>() };

/** Home as it really is: it arms the cue (useSnowOnReturn) around the snowfall. */
function Home() {
  const [focused, setFocused] = React.useState(true);
  React.useEffect(() => {
    mockNavigation.listeners.add(setFocused);
    return () => {
      mockNavigation.listeners.delete(setFocused);
    };
  }, []);
  useSnowOnReturn(focused);
  return React.createElement(HeaderSnowfall);
}

function mount(element = React.createElement(HeaderSnowfall)) {
  act(() => {
    root = create(element);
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
/** Another screen covers Home, then goes: both navigation focus and the snowfall's focus change. */
const navigate = (focused: boolean) =>
  act(() => {
    mockNavigation.listeners.forEach((listener) => listener(focused));
    mockFocus.active = focused;
    mockFocus.listeners.forEach((listener) => listener(focused));
  });
/** An AppState change; useWhileFocused's own AppState listener is mocked by setFocus. */
const appState = (state: string) => {
  act(() => mockAppState.listeners.forEach((listener) => listener(state)));
  setFocus(state === 'active');
};
const lastRunning = () => mockClock.setRunning.mock.calls.at(-1)?.[0];

beforeEach(() => {
  mockFocus.active = true;
  mockClock.setRunning.mockClear();
  mockClock.reset.mockClear();
  mockSplash.setState({ uncovered: true });
  useSettingsStore.setState({ biometricUnlockEnabled: false });
  useAppLockStore.setState({ isLocked: null });
  mockRTL = false;
  mockCanDraw = true;
  // A fresh launch: the module-level cue is armed again.
  snowCue.arm();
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

test('no snow and no clock on a phone Skia cannot draw on', () => {
  mockCanDraw = false;
  act(() => {
    root = create(<HeaderSnowfall />);
  });
  expect(root!.toJSON()).toBeNull();
  expect(mockClock.setRunning).not.toHaveBeenCalled();
});

test('snows again, from the start, each time Home comes back from another screen', () => {
  mount();
  act(() => mockSettle!(true, false));
  // Home lost focus to the editor, or the app went to the background:
  // useSnowOnReturn arms the cue.
  setFocus(false);
  snowCue.arm();
  setFocus(true);
  expect(mockClock.reset).toHaveBeenCalledTimes(2);
  expect(snowing()).toBe(true);
  expect(lastRunning()).toBe(true);

  // Left again mid-fall: it starts over.
  setFocus(false);
  snowCue.arm();
  setFocus(true);
  expect(mockClock.reset).toHaveBeenCalledTimes(3);
  expect(snowing()).toBe(true);
});

test('does not snow again after a pause unless the cue was armed', () => {
  mount();
  act(() => mockSettle!(true, false));
  setFocus(false);
  setFocus(true);
  expect(mockClock.reset).toHaveBeenCalledTimes(1);
  expect(snowing()).toBe(false);
  expect(lastRunning()).toBe(false);
});

test('a paused snowfall carries on where it was unless the cue was armed', () => {
  mount();
  setFocus(false);
  expect(lastRunning()).toBe(false);
  setFocus(true);
  expect(lastRunning()).toBe(true);
  expect(mockClock.reset).toHaveBeenCalledTimes(1);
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

test('waits for the app-lock cover on a later return too', () => {
  useSettingsStore.setState({ biometricUnlockEnabled: true });
  useAppLockStore.setState({ isLocked: false });
  mount(React.createElement(Home));
  act(() => mockSettle!(true, false));
  // Away long enough to lock; Home comes back under the lock cover.
  appState('background');
  act(() => useAppLockStore.setState({ isLocked: true }));
  appState('active');
  expect(snowing()).toBe(false);
  expect(mockClock.reset).toHaveBeenCalledTimes(1);

  act(() => useAppLockStore.setState({ isLocked: false }));
  expect(snowing()).toBe(true);
  expect(mockClock.reset).toHaveBeenCalledTimes(2);
});

describe('on the Home screen', () => {
  test('snows again when Home comes back from another screen', () => {
    mount(React.createElement(Home));
    act(() => mockSettle!(true, false));
    navigate(false);
    navigate(true);
    expect(mockClock.reset).toHaveBeenCalledTimes(2);
    expect(snowing()).toBe(true);
  });

  test('snows again after the app was inactive or in the background', () => {
    mount(React.createElement(Home));
    act(() => mockSettle!(true, false));

    // An iOS permission dialog or purchase sheet.
    appState('inactive');
    appState('active');
    expect(mockClock.reset).toHaveBeenCalledTimes(2);
    expect(snowing()).toBe(true);

    act(() => mockSettle!(true, false));
    appState('background');
    appState('active');
    expect(mockClock.reset).toHaveBeenCalledTimes(3);
    expect(snowing()).toBe(true);
  });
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

  test('runs under a camera cutout in landscape', () => {
    mockInsets = { left: 48, right: 0 };
    renderLedge();
    const host = root!.root.findByProps({ pointerEvents: 'none' });
    expect(Object.assign({}, ...host.props.style)).toMatchObject({
      marginLeft: -48,
      marginRight: -0,
    });
    mockInsets = { left: 0, right: 0 };
  });

  test('is mirrored in RTL, so the low snow stays under the avatar', () => {
    mockRTL = true;
    expect(mirrored(renderLedge())).toBe(true);
  });
});
