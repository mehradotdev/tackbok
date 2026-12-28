import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { useTodayMs } from './useTodayMs';

let mockAppStateListener: ((state: string) => void) | undefined;
jest.mock('react-native', () => ({
  AppState: {
    addEventListener: (_: string, listener: (state: string) => void) => {
      mockAppStateListener = listener;
      return { remove: () => (mockAppStateListener = undefined) };
    },
  },
}));

const DAY_27 = new Date(2026, 11, 27).getTime();
const DAY_28 = new Date(2026, 11, 28).getTime();
const DAY_29 = new Date(2026, 11, 29).getTime();

let renders: number[] = [];
let root: ReactTestRenderer;
function Harness() {
  renders.push(useTodayMs());
  return null;
}

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 27, 22, 0) });
  renders = [];
  act(() => {
    root = create(<Harness />);
  });
});
afterEach(() => {
  act(() => root.unmount());
  jest.useRealTimers();
});

it('changes at each midnight while the app stays open, and not before', () => {
  act(() => jest.advanceTimersByTime(2 * 60 * 60 * 1000 - 1));
  expect(renders).toEqual([DAY_27]);
  act(() => jest.advanceTimersByTime(1));
  expect(renders).toEqual([DAY_27, DAY_28]);
  act(() => jest.advanceTimersByTime(24 * 60 * 60 * 1000));
  expect(renders).toEqual([DAY_27, DAY_28, DAY_29]);
});

it('catches up when the app returns on a new day, without its timer', () => {
  act(() => mockAppStateListener?.('active'));
  expect(renders).toEqual([DAY_27]);
  jest.setSystemTime(new Date(2026, 11, 28, 8, 0));
  act(() => mockAppStateListener?.('active'));
  expect(renders).toEqual([DAY_27, DAY_28]);
});

it('leaves no timer or listener behind', () => {
  act(() => root.unmount());
  expect(jest.getTimerCount()).toBe(0);
  expect(mockAppStateListener).toBeUndefined();
});
