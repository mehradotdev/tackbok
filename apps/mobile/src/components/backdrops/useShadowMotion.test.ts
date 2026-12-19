import type { SharedValue } from 'react-native-reanimated';
import { useShadowMotion } from './useShadowMotion';

let mockReducedMotion = false;
let mockCleanup: () => void;
let mockAppState: (state: string) => void;
let mockPlay: (() => void) | undefined;
const mockBusy = jest.fn();
const mockUnregister = jest.fn(() => {
  mockPlay = undefined;
});
const mockRegister = jest.fn((play: () => void) => {
  mockPlay = play;
  return mockUnregister;
});
const mockRemove = jest.fn();
const mockTime = { value: 0 } as SharedValue<number>;
// Animated reactions, run by `advance` as the UI thread would after each frame.
let mockReactions: {
  prepare: () => unknown;
  react: (value: unknown, previous: unknown) => void;
  previous: unknown;
}[] = [];
/** Moves the backdrop clock on by `seconds`, then runs the reactions. */
function advance(seconds: number) {
  mockTime.value += seconds;
  for (const reaction of mockReactions) {
    const value = reaction.prepare();
    reaction.react(value, reaction.previous);
    reaction.previous = value;
  }
}

jest.mock('react', () => ({
  useCallback: (callback: unknown) => callback,
  useRef: (current: unknown) => ({ current }),
  useMemo: (factory: () => unknown) => factory(),
}));
jest.mock('expo-router', () => ({
  useFocusEffect: (effect: () => () => void) => {
    mockCleanup = effect();
  },
}));
jest.mock('react-native', () => ({
  AppState: {
    currentState: 'active',
    addEventListener: (_event: string, callback: (state: string) => void) => {
      mockAppState = callback;
      return { remove: mockRemove };
    },
  },
}));
jest.mock('react-native-reanimated', () => ({
  useSharedValue: (value: unknown) => ({ value }),
  useDerivedValue: (updater: () => unknown) => ({
    get value() {
      return updater();
    },
  }),
  useAnimatedReaction: (
    prepare: () => unknown,
    react: (value: unknown, previous: unknown) => void,
  ) => {
    mockReactions.push({ prepare, react, previous: null });
  },
}));
jest.mock('react-native-worklets', () => ({
  scheduleOnRN: (callback: (...args: unknown[]) => void, ...args: unknown[]) =>
    callback(...args),
  scheduleOnUI: (callback: () => void) => callback(),
}));
jest.mock('./backdrop-still', () => ({
  useBackdropReducedMotion: () => mockReducedMotion,
}));
let mockCovered = false;
jest.mock('./backdrop-covered', () => ({
  useBackdropCovered: () => mockCovered,
  backdropCoveredNow: () => mockCovered,
}));
jest.mock('./PetInteraction', () => ({
  usePetInteraction: () => ({ register: mockRegister, setBusy: mockBusy }),
}));

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  mockReducedMotion = false;
  mockCovered = false;
  mockPlay = undefined;
  mockReactions = [];
  mockTime.value = 0;
});
afterEach(() => {
  mockCleanup?.();
  jest.useRealTimers();
});

it('ignores repeated presses until the performance finishes', () => {
  const motion = useShadowMotion(false, mockTime);
  mockPlay!();
  advance(1);
  mockPlay!();
  mockPlay!();
  expect(motion.performance.value).toBe(1);
  expect(mockBusy).toHaveBeenLastCalledWith(true);
  advance(3);
  expect(mockBusy).toHaveBeenLastCalledWith(false);
  expect(motion.performance.value).toBe(0);
  mockPlay!();
  advance(0.5);
  expect(motion.performance.value).toBe(0.5);
});

it('steps the performance with the backdrop clock, the same linear 0 to 4 s ramp', () => {
  const motion = useShadowMotion(false, mockTime);
  mockTime.value = 100;
  mockPlay!();
  expect(motion.performance.value).toBe(0);
  for (const seconds of [1 / 30, 0.5, 2.25, 3.99]) {
    mockTime.value = 100 + seconds;
    expect(motion.performance.value).toBeCloseTo(seconds);
  }
});

it('cancels on background, rejects stale completion, and does not replay on resume', () => {
  const motion = useShadowMotion(false, mockTime);
  mockPlay!();
  const stalePlay = mockPlay!;
  mockAppState('background');
  expect(mockPlay).toBeUndefined();
  expect(motion.performance.value).toBe(0);
  stalePlay();
  advance(5);
  expect(motion.performance.value).toBe(0);
  mockAppState('active');
  expect(motion.performance.value).toBe(0);
  mockPlay!();
  advance(2);
  expect(mockBusy).toHaveBeenLastCalledWith(true);
  advance(2);
  expect(mockBusy).toHaveBeenLastCalledWith(false);
});

it('shows only a timed still expression in reduced motion, then restores rest', () => {
  mockReducedMotion = true;
  const motion = useShadowMotion(false, mockTime);
  mockPlay!();
  mockPlay!();
  expect(motion.idle.value).toBe(0);
  expect(motion.performance.value).toBe(-1);
  jest.advanceTimersByTime(1800);
  expect(motion.performance.value).toBe(0);
  expect(mockBusy).toHaveBeenLastCalledWith(false);
});

it('cleans up a still timer on blur and keeps previews unregistered and frozen', () => {
  mockReducedMotion = true;
  const motion = useShadowMotion(false, mockTime);
  mockPlay!();
  mockCleanup();
  expect(jest.getTimerCount()).toBe(0);
  expect(motion.performance.value).toBe(0);
  expect(mockRemove).toHaveBeenCalled();
  jest.clearAllMocks();
  const preview = useShadowMotion(true, mockTime);
  expect(mockRegister).not.toHaveBeenCalled();
  advance(10);
  expect(preview.performance.value).toBe(0);
});

it('selects either performance with equal probability and permits repeats', () => {
  const random = jest.spyOn(Math, 'random').mockReturnValue(0.2);
  try {
    const motion = useShadowMotion(false, mockTime);
    mockPlay!();
    expect(motion.variant.value).toBe(0);
    advance(4);
    random.mockReturnValue(0.8);
    mockPlay!();
    expect(motion.variant.value).toBe(1);
    advance(4);
    mockPlay!();
    expect(motion.variant.value).toBe(1);
  } finally {
    random.mockRestore();
  }
});

it('stays still while a sheet or the lock covers the backdrop', () => {
  mockCovered = true;
  useShadowMotion(false, mockTime);
  expect(mockRegister).not.toHaveBeenCalled();
  mockAppState('active');
  expect(mockRegister).not.toHaveBeenCalled();
});

it('takes the idle loop from the backdrop clock, and holds it at rest when still', () => {
  mockTime.value = 24 + 5;
  expect(useShadowMotion(false, mockTime).idle.value).toBeCloseTo(5);
  expect(useShadowMotion(true, mockTime).idle.value).toBe(0);
  mockReducedMotion = true;
  expect(useShadowMotion(false, mockTime).idle.value).toBe(0);
});
