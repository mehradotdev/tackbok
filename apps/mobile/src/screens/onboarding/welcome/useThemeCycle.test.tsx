import React, { useEffect } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { useThemeCycle, useWipeProgress } from './useThemeCycle';

type Done = (finished: boolean) => void;
const mockTimings: { target: number; duration: number; done?: Done }[] = [];
let mockReducedMotion = false;
let mockScreenReader = false;
let mockScreenReaderListener: ((on: boolean) => void) | undefined;
let mockAppStateListener: ((state: string) => void) | undefined;
let mockBlur: (() => void) | undefined;
type Reaction = (now: boolean, before: boolean | null) => void;
let mockReaction: Reaction | undefined;
const mockChooseTheme = jest.fn();
const mockSettings = { theme: 'dark', festiveTouchesEnabled: true };
const IDS = ['light', 'dark', 'bea', 'shiro'];

jest.mock('react-native-reanimated', () => {
  const { useRef } = jest.requireActual<typeof import('react')>('react');
  return {
    useReducedMotion: () => mockReducedMotion,
    useSharedValue: (value: number) =>
      useRef({
        value,
        get() {
          return this.value;
        },
        set(next: number) {
          this.value = next;
        },
      }).current,
    useDerivedValue: (compute: () => number) => ({
      get value() {
        return compute();
      },
    }),
    useAnimatedReaction: (_prepare: unknown, react: Reaction) => {
      mockReaction = react;
    },
    cancelAnimation: () => {},
    withTiming: (target: number, config: { duration: number }, done?: Done) => {
      mockTimings.push({ target, duration: config.duration, done });
      return target;
    },
    Easing: { linear: 'linear', cubic: 'cubic', inOut: () => 'inOut', out: () => 'out' },
    ReduceMotion: { Never: 'never' },
  };
});
jest.mock('react-native-worklets', () => ({
  scheduleOnRN: (callback: (...args: unknown[]) => void, ...args: unknown[]) =>
    callback(...args),
}));
jest.mock('react-native', () => ({
  AccessibilityInfo: {
    isScreenReaderEnabled: async () => mockScreenReader,
    addEventListener: (_event: string, listener: (on: boolean) => void) => {
      mockScreenReaderListener = listener;
      return { remove: () => {} };
    },
  },
  AppState: {
    currentState: 'active',
    addEventListener: (_event: string, listener: (state: string) => void) => {
      mockAppStateListener = listener;
      return { remove: () => {} };
    },
  },
}));
jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual<typeof import('react')>('react');
  return {
    useFocusEffect: (effect: () => () => void) =>
      useEffect(() => {
        mockBlur = effect();
        return mockBlur;
      }, [effect]),
  };
});
jest.mock('~/lib/settings', () => ({
  useSettingsStore: (select: (s: typeof mockSettings) => unknown) => select(mockSettings),
}));
jest.mock('~/lib/appVersion', () => ({ currentAppVersion: () => '2.0.0' }));
jest.mock('~/lib/theme/chooseTheme', () => ({
  chooseTheme: (id: string) => mockChooseTheme(id),
}));
jest.mock('~/lib/theme/themes', () => ({ THEMES: [] }));
jest.mock('./dial-data', () => ({
  ...jest.requireActual<typeof import('./dial-data')>('./dial-data'),
  dialThemeIds: () => IDS,
}));
// Every still is decoded at once.
jest.mock('./useStills', () => ({
  useLoadedStills: (ids: string[]) => Object.fromEntries(ids.map((id) => [id, {}])),
}));

let cycle: ReturnType<typeof useThemeCycle>;
function Probe({ settled, stillsOn = false }: { settled: boolean; stillsOn?: boolean }) {
  const value = useThemeCycle({ settled, stillsOn });
  useEffect(() => {
    cycle = value;
  });
  return null;
}

let root: ReactTestRenderer;
async function render(settled = true, stillsOn = false) {
  await act(async () => {
    root = create(<Probe settled={settled} stillsOn={stillsOn} />);
  });
}
/** Runs the latest wipe through: text switches halfway, then it ends. */
function finishWipe() {
  act(() => mockReaction?.(true, false));
  finish(WIPE);
}
/** Finishes the latest animation of `duration` ms. */
function finish(duration: number) {
  const timing = [...mockTimings].reverse().find((t) => t.duration === duration);
  act(() => timing?.done?.(true));
}
const ENTRANCE = 450;
const WIPE = 700;
const STEP = 4000;
const restsStarted = () => mockTimings.filter((t) => t.duration === STEP).length;

beforeEach(() => {
  jest.useFakeTimers();
  mockTimings.length = 0;
  mockReducedMotion = false;
  mockScreenReader = false;
  mockSettings.theme = 'dark';
  mockChooseTheme.mockClear();
});
afterEach(() => {
  act(() => root?.unmount());
  jest.useRealTimers();
});

test('the dial opens on the saved theme and waits for the intro', async () => {
  await render(false);
  expect(cycle.index).toBe(1);
  expect(cycle.shownThemeId).toBe('dark');
  expect(restsStarted()).toBe(0);
  expect(cycle.active).toBe(false);
});

test('after the fan-out, autoplay moves on one theme per rest without saving it', async () => {
  await render();
  expect(restsStarted()).toBe(0);
  finish(ENTRANCE);
  expect(restsStarted()).toBe(1);

  finish(STEP);
  expect(cycle.index).toBe(2);
  expect(cycle.centredThemeId).toBe('bea');
  expect(cycle.wipe).toEqual({ from: 1, to: 2, step: 1, wrap: false });
  expect(restsStarted()).toBe(2);
  expect(mockChooseTheme).not.toHaveBeenCalled();
});

test('one lap: past the last theme back to the first, then stops where it began', async () => {
  await render();
  finish(ENTRANCE);
  const visited: number[] = [];
  for (let i = 0; i < 6 && cycle.playing; i++) {
    finish(STEP);
    visited.push(cycle.index);
  }
  expect(visited).toEqual([2, 3, 0, 1]);
  expect(cycle.playing).toBe(false);
  // Only the run back to the first theme is a wrap; the rest go forward.
  expect(cycle.wipe).toMatchObject({ from: 0, to: 1, wrap: false });
  expect(cycle.centredThemeId).toBe('dark');
});

test('a pick stops autoplay for good and saves that theme', async () => {
  await render();
  finish(ENTRANCE);
  act(() => cycle.pick(3));
  expect(cycle.playing).toBe(false);
  expect(cycle.index).toBe(3);
  expect(mockChooseTheme).toHaveBeenCalledWith('shiro');
  const rests = restsStarted();
  act(() => jest.advanceTimersByTime(20_000));
  expect(restsStarted()).toBe(rests);
});

test('picks past either end stay on the dial', async () => {
  await render();
  act(() => cycle.pick(-1));
  expect(cycle.index).toBe(0);
  act(() => cycle.pick(9));
  expect(cycle.index).toBe(3);
});

test('a spun dial takes its theme only once it has rested', async () => {
  await render();
  finish(ENTRANCE);
  act(() => cycle.grab());
  expect(cycle.playing).toBe(false);

  act(() => cycle.land(2));
  act(() => jest.advanceTimersByTime(100));
  // Grabbed again before it settled: nothing changes.
  act(() => cycle.grab());
  act(() => jest.advanceTimersByTime(500));
  expect(cycle.index).toBe(1);
  expect(mockChooseTheme).not.toHaveBeenCalled();

  act(() => cycle.land(3));
  act(() => jest.advanceTimersByTime(150));
  expect(cycle.index).toBe(3);
  expect(cycle.wipe.to).toBe(3);
  expect(mockChooseTheme).toHaveBeenCalledWith('shiro');
});

test('play starts a new lap from where the dial is', async () => {
  await render();
  finish(ENTRANCE);
  act(() => cycle.pick(3));
  act(() => cycle.togglePlay());
  expect(cycle.playing).toBe(true);
  const visited: number[] = [];
  for (let i = 0; i < 6 && cycle.playing; i++) {
    finish(STEP);
    visited.push(cycle.index);
  }
  expect(visited).toEqual([0, 1, 2, 3]);
  act(() => cycle.togglePlay());
  expect(cycle.playing).toBe(true);
  act(() => cycle.togglePlay());
  expect(cycle.playing).toBe(false);
});

test('autoplay waits while the app is in the background, then rests afresh', async () => {
  await render();
  finish(ENTRANCE);
  const rests = restsStarted();
  act(() => mockAppStateListener?.('background'));
  // A rest cancelled by the background never moves the dial.
  expect(cycle.index).toBe(1);
  act(() => mockAppStateListener?.('active'));
  expect(restsStarted()).toBe(rests + 1);
  expect(cycle.playing).toBe(true);
});

test('autoplay waits while another screen covers Welcome', async () => {
  await render();
  finish(ENTRANCE);
  expect(cycle.focused).toBe(true);
  act(() => mockBlur?.());
  expect(cycle.focused).toBe(false);
});

test('a screen reader stops autoplay, at launch or when turned on', async () => {
  mockScreenReader = true;
  await render();
  finish(ENTRANCE);
  expect(cycle.playing).toBe(false);
  expect(restsStarted()).toBe(0);

  act(() => root.unmount());
  mockScreenReader = false;
  await render();
  finish(ENTRANCE);
  expect(cycle.playing).toBe(true);
  act(() => mockScreenReaderListener?.(true));
  expect(cycle.playing).toBe(false);
});

test('Reduce Motion: no autoplay, no fan-out, and wipes become instant swaps', async () => {
  mockReducedMotion = true;
  await render();
  expect(cycle.playing).toBe(false);
  expect(restsStarted()).toBe(0);
  expect(mockTimings.some((t) => t.duration === ENTRANCE)).toBe(false);

  act(() => cycle.pick(2));
  expect(cycle.shownThemeId).toBe('bea');
  expect(cycle.liveThemeId).toBe('bea');
});

test('phones: live art plays only on the saved theme, stills for previews', async () => {
  await render(true, true);
  finish(ENTRANCE);
  expect(cycle.liveThemeId).toBe('dark');
  finish(STEP);
  // Wiping to a preview: no live art.
  expect(cycle.liveThemeId).toBeNull();
  finishWipe();
  expect(cycle.shownThemeId).toBe('bea');
  expect(cycle.liveThemeId).toBeNull();
});

test('tablets (no stills): live art plays on each theme autoplay rests on', async () => {
  await render(true, false);
  finish(ENTRANCE);
  finish(STEP);
  expect(cycle.liveThemeId).toBeNull();
  finishWipe();
  expect(cycle.shownThemeId).toBe('bea');
  expect(cycle.liveThemeId).toBe('bea');
});

test('a rest that ends as a finger lands does not move the dial', async () => {
  await render();
  finish(ENTRANCE);
  const rest = [...mockTimings].reverse().find((t) => t.duration === STEP);
  act(() => {
    cycle.grab();
    // Already queued on the UI thread before the grab arrived.
    rest?.done?.(true);
  });
  expect(cycle.index).toBe(1);
  expect(cycle.wipe.step).toBe(0);
});

test('quick screen reader adjusts each move one theme on', async () => {
  await render();
  act(() => {
    cycle.adjust(1);
    cycle.adjust(1);
  });
  expect(cycle.index).toBe(3);
  expect(mockChooseTheme).toHaveBeenLastCalledWith('shiro');
});

test('a rest that ends as the app goes to the background does not move the dial', async () => {
  await render();
  finish(ENTRANCE);
  const rest = [...mockTimings].reverse().find((t) => t.duration === STEP);
  act(() => mockAppStateListener?.('background'));
  act(() => rest?.done?.(true));
  expect(cycle.index).toBe(1);
});

test('a theme saved on a later step moves the dial to it without saving again', async () => {
  await render();
  finish(ENTRANCE);
  act(() => mockBlur?.());
  mockSettings.theme = 'shiro';
  act(() => root.update(<Probe settled />));
  expect(cycle.index).toBe(3);
  expect(cycle.playing).toBe(false);
  expect(mockChooseTheme).not.toHaveBeenCalled();
});

test('moving on takes a spin that is still settling', async () => {
  await render();
  finish(ENTRANCE);
  act(() => cycle.grab());
  act(() => cycle.land(2));
  let adopted = '';
  act(() => {
    adopted = cycle.settle();
  });
  expect(adopted).toBe('bea');
  expect(mockChooseTheme).toHaveBeenCalledTimes(1);
  act(() => jest.advanceTimersByTime(500));
  expect(mockChooseTheme).toHaveBeenCalledTimes(1);
});

test('a spin that rests after Welcome is covered goes back, unsaved', async () => {
  await render();
  finish(ENTRANCE);
  act(() => cycle.grab());
  act(() => mockBlur?.());
  act(() => cycle.land(3));
  act(() => jest.advanceTimersByTime(500));
  expect(cycle.index).toBe(1);
  expect(mockChooseTheme).not.toHaveBeenCalled();
});

test('play right after a spin starts the lap from where it rests', async () => {
  await render();
  finish(ENTRANCE);
  act(() => cycle.grab());
  act(() => cycle.land(3));
  act(() => cycle.togglePlay());
  expect(cycle.index).toBe(3);
  expect(mockChooseTheme).toHaveBeenCalledWith('shiro');
  finish(STEP);
  expect(cycle.index).toBe(0);
});

test("autoplay's run back to the first theme is marked as a wrap; a pick back is not", async () => {
  mockSettings.theme = 'shiro';
  await render();
  finish(ENTRANCE);
  finish(STEP);
  expect(cycle.wipe).toMatchObject({ from: 3, to: 0, wrap: true });
  act(() => cycle.pick(3));
  act(() => cycle.pick(1));
  expect(cycle.wipe).toMatchObject({ to: 1, wrap: false });
});

test('the screen holds the theme on it until the next wipe starts', async () => {
  await render();
  finish(ENTRANCE);
  finish(STEP);
  finishWipe();
  const wipe = cycle.wipe;
  let progress = { value: -1 };
  function Shown({ step }: { step: number }) {
    const shown = useWipeProgress({ ...cycle, wipe: { ...wipe, step } });
    useEffect(() => {
      progress = shown;
    });
    return null;
  }
  // The finished wipe's progress shows its end, the theme on screen.
  act(() => root.update(<Shown step={wipe.step} />));
  expect(progress.value).toBe(1);
  // A new pair whose wipe has not started yet still shows that theme, its
  // start, not the finished wipe's end (which would flash the theme before).
  act(() => root.update(<Shown step={wipe.step + 1} />));
  expect(progress.value).toBe(0);
});
