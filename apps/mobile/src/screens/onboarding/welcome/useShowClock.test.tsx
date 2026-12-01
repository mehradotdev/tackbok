import React, { useEffect } from 'react';
import { act, create } from 'react-test-renderer';
import { useShowClock } from './useShowClock';

let mockReducedMotion = false;
const mockTiming = jest.fn(
  (target: number, _config: unknown, callback?: (finished: boolean) => void) => {
    mockFinish = callback;
    return target;
  },
);
let mockFinish: ((finished: boolean) => void) | undefined;
const mockCancel = jest.fn();

jest.mock('react-native-reanimated', () => {
  const { useRef } = jest.requireActual<typeof import('react')>('react');
  return {
    useReducedMotion: () => mockReducedMotion,
    useSharedValue: (value: number) =>
      useRef({
        value,
        set(next: number) {
          this.value = next;
        },
      }).current,
    cancelAnimation: (value: unknown) => mockCancel(value),
    withTiming: (...args: Parameters<typeof mockTiming>) => mockTiming(...args),
    Easing: { linear: 'linear' },
    ReduceMotion: { Never: 'never' },
  };
});
jest.mock('react-native-worklets', () => ({
  scheduleOnRN: (callback: (value: boolean) => void, value: boolean) => callback(value),
}));

let result: ReturnType<typeof useShowClock>;
const capture = (value: typeof result) => {
  result = value;
};
function Probe({ ready }: { ready: boolean }) {
  const clock = useShowClock(4900, ready);
  useEffect(() => capture(clock));
  return null;
}

beforeEach(() => {
  jest.clearAllMocks();
  mockReducedMotion = false;
  mockFinish = undefined;
});

test('Reduce Motion opens on the settled frame and never animates', () => {
  mockReducedMotion = true;
  let root!: ReturnType<typeof create>;
  act(() => {
    root = create(<Probe ready={true} />);
  });
  expect(result.clock.value).toBe(4900);
  expect(result.settled).toBe(true);
  expect(mockTiming).not.toHaveBeenCalled();
  act(() => root.unmount());
});

test('the show waits for its first pictures, runs once, then settles', () => {
  let root!: ReturnType<typeof create>;
  act(() => {
    root = create(<Probe ready={false} />);
  });
  expect(mockTiming).not.toHaveBeenCalled();
  expect(result.settled).toBe(false);

  act(() => root.update(<Probe ready={true} />));
  expect(mockTiming).toHaveBeenCalledTimes(1);
  expect(mockTiming.mock.calls[0]![1]).toMatchObject({
    duration: 4900,
    reduceMotion: 'never',
  });

  act(() => root.update(<Probe ready={true} />));
  expect(mockTiming).toHaveBeenCalledTimes(1);

  act(() => mockFinish?.(true));
  expect(result.settled).toBe(true);
  act(() => root.unmount());
});

test('a tap jumps to the end', () => {
  let root!: ReturnType<typeof create>;
  act(() => {
    root = create(<Probe ready={true} />);
  });
  act(() => result.finish());
  expect(mockCancel).toHaveBeenCalledWith(result.clock);
  expect(result.clock.value).toBe(4900);
  expect(result.settled).toBe(true);
  act(() => root.unmount());
});
