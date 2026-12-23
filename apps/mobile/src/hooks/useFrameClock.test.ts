import type { FrameInfo, SharedValue } from 'react-native-reanimated';
import { useFrameClock } from './useFrameClock';

// Every clock's frame callback; each one ignores frames while it isn't running.
const mockFrames: ((info: FrameInfo) => void)[] = [];
const mockSetActive = jest.fn();

jest.mock('react', () => ({ useCallback: (callback: unknown) => callback }));
jest.mock('react-native-reanimated', () => ({
  useSharedValue: (value: unknown) => ({ value }),
  useFrameCallback: (callback: (info: FrameInfo) => void) => {
    mockFrames.push(callback);
    return { setActive: mockSetActive };
  },
}));

/** Runs `count` display frames of `ms` each. */
function frames(count: number, ms: number) {
  for (let i = 0; i < count; i++) {
    for (const frame of mockFrames) frame({ timeSincePreviousFrame: ms } as FrameInfo);
  }
}

beforeEach(() => {
  jest.clearAllMocks();
  mockFrames.length = 0;
});

it('only ticks while running', () => {
  const clock = useFrameClock();
  frames(3, 16);
  expect(clock.time.value).toBe(0);
  clock.setRunning(true);
  expect(mockSetActive).toHaveBeenLastCalledWith(true);
  frames(3, 16);
  expect(clock.time.value).toBeCloseTo(0.048);
  clock.setRunning(false);
  expect(mockSetActive).toHaveBeenLastCalledWith(false);
});

it('moves in steps of about 1 / fps at 60 and 90 Hz', () => {
  const clock = useFrameClock(30);
  clock.setRunning(true);
  const seen = new Set<number>();
  for (let i = 0; i < 60; i++) {
    frames(1, 1000 / 60);
    seen.add(clock.time.value);
  }
  // Every second frame at 60 Hz: 30 steps in one second (plus the starting 0).
  expect(seen.size).toBe(31);
  expect(clock.time.value).toBeCloseTo(1, 5);
  clock.reset();
  seen.clear();
  for (let i = 0; i < 90; i++) {
    frames(1, 1000 / 90);
    seen.add(clock.time.value);
  }
  expect(seen.size).toBe(31);
});

it('wraps at wrapSeconds', () => {
  const clock = useFrameClock(null, 1);
  clock.setRunning(true);
  frames(30, 50);
  expect(clock.time.value).toBeCloseTo(0.5, 5);
  expect(clock.time.value).toBeLessThan(1);
});

it('counts a stall as one short frame, so the scene does not jump', () => {
  const clock = useFrameClock();
  clock.setRunning(true);
  frames(1, 2000);
  expect(clock.time.value).toBeCloseTo(0.05);
});

it('carries on from a shared time base when it starts', () => {
  const shared = { value: 0 } as SharedValue<number>;
  const home = useFrameClock(null, undefined, shared);
  home.setRunning(true);
  frames(10, 50);
  home.setRunning(false);
  expect(shared.value).toBeCloseTo(0.5);
  // A pushed screen's clock picks up where Home's stopped, and Home's picks
  // up the pushed screen's time when it runs again.
  const pushed = useFrameClock(null, undefined, shared);
  pushed.setRunning(true);
  expect(pushed.time.value).toBeCloseTo(0.5);
  frames(4, 50);
  pushed.setRunning(false);
  home.setRunning(true);
  expect(home.time.value).toBeCloseTo(0.7);
  frames(2, 50);
  expect(home.time.value).toBeCloseTo(0.8);
  expect(shared.value).toBeCloseTo(0.8);
  // The stopped clock no longer writes, and a reset doesn't rewind the others.
  expect(pushed.time.value).toBeCloseTo(0.7);
  pushed.reset();
  expect(shared.value).toBeCloseTo(0.8);
});

it('keeps normal speed when two clocks share a base for a frame or two', () => {
  const shared = { value: 0 } as SharedValue<number>;
  const home = useFrameClock(null, 1, shared);
  const pushed = useFrameClock(null, 1, shared);
  home.setRunning(true);
  frames(18, 50);
  pushed.setRunning(true);
  frames(2, 50);
  home.setRunning(false);
  frames(2, 50);
  // 22 frames of 50 ms, wrapped at 1 s: no double speed, no jump.
  expect(pushed.time.value).toBeCloseTo(0.1, 5);
  expect(shared.value).toBeCloseTo(0.1, 5);
});

it('keeps pace with a lone clock at the capped fps the scenes use', () => {
  const lone = useFrameClock(30, 10);
  lone.setRunning(true);
  frames(40, 1000 / 60);
  lone.setRunning(false);
  const shared = { value: 0 } as SharedValue<number>;
  const home = useFrameClock(30, 10, shared);
  const pushed = useFrameClock(30, 10, shared);
  home.setRunning(true);
  frames(30, 1000 / 60);
  pushed.setRunning(true);
  frames(3, 1000 / 60);
  home.setRunning(false);
  frames(7, 1000 / 60);
  // Within one 1/30 s step of the lone clock after the same 40 frames.
  expect(Math.abs(pushed.time.value - lone.time.value)).toBeLessThanOrEqual(
    1 / 30 + 1e-9,
  );
});
