import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { SPLASH_TIMELINES, useSplashActive } from '~/lib/splash';
import { SplashAnimation } from './SplashAnimation';

type Timing = { duration: number; done: (finished: boolean) => void };
const mockTimings: Timing[] = [];
/** What the animation's clock reads, and everything written to it. */
let mockNow = 0;
const mockWrites: unknown[] = [];
const mockTime = {
  value: 0,
  get: () => mockNow,
  set: (value: unknown) => mockWrites.push(value),
};
let mockCanDraw = true;

jest.mock('~/lib/skiaGpu', () => ({ canDrawSkia: () => mockCanDraw }));
jest.mock('react-native', () => ({
  StyleSheet: { absoluteFill: {}, create: (s: unknown) => s },
}));
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: 'AnimatedView' },
  Easing: { inOut: () => () => 0, cubic: 0, linear: 0 },
  ReduceMotion: { Never: 'never' },
  useSharedValue: () => mockTime,
  useDerivedValue: () => ({ value: 0 }),
  useAnimatedStyle: () => ({}),
  useAnimatedReaction: () => {},
  withTiming: (_: number, { duration }: Timing, done: Timing['done']) => {
    mockTimings.push({ duration, done });
    return 'timing';
  },
}));
jest.mock('react-native-worklets', () => ({
  scheduleOnRN: (fn: () => void) => fn(),
}));
jest.mock('react-native-skia', () => ({
  Canvas: 'Canvas',
  Fill: 'Fill',
  Group: 'Group',
  Line: 'Line',
  LinearGradient: 'LinearGradient',
  Path: 'Path',
  Rect: 'Rect',
  RoundedRect: 'RoundedRect',
  Skia: { Path: { MakeFromSVGString: () => ({}) } },
  rect: () => ({}),
  vec: () => ({}),
}));
jest.mock('uniwind', () => ({ useCSSVariable: () => ['#111111'] }));
jest.mock('~/components/TackbokLogo', () => ({
  TACKBOK_LOGO_PATHS: [],
  TackbokLogo: 'Logo',
}));

const onFinish = jest.fn();
let tree: ReactTestRenderer;
/** Lays the overlay out and lets it draw its first two frames. */
function start(mode: 'story' | 'fade' = 'story') {
  act(() => {
    tree = create(
      <SplashAnimation
        mode={mode}
        onCover={() => {}}
        onStart={() => {}}
        onFinish={onFinish}
      />,
    );
  });
  act(() =>
    tree.root
      .findAllByType('AnimatedView' as never)[0]
      .props.onLayout({ nativeEvent: { layout: { width: 400, height: 800 } } }),
  );
  act(() => jest.advanceTimersByTime(50));
}
const canvases = () => tree.root.findAllByType('Canvas' as never).length;

beforeEach(() => {
  jest.useFakeTimers();
  mockTimings.length = 0;
  mockWrites.length = 0;
  mockNow = 0;
  mockCanDraw = true;
  onFinish.mockClear();
  useSplashActive.setState({ active: true, revealed: false, fading: false });
});
afterEach(() => jest.useRealTimers());

it('plays the story once on a phone with a GPU', () => {
  start();
  act(() => jest.advanceTimersByTime(500));
  expect(mockTimings.map((t) => t.duration)).toEqual([SPLASH_TIMELINES.story.duration]);
  expect(canvases()).toBe(1);
});

it('cross-fades from the start without a GPU, and finishes once', () => {
  mockCanDraw = false;
  start();
  mockNow = 100;
  act(() => jest.advanceTimersByTime(500));
  expect(mockWrites).toEqual(['timing', 0, 'timing']);
  expect(canvases()).toBe(0);
  const [story, fade] = mockTimings;
  expect(fade.duration).toBe(SPLASH_TIMELINES.fade.duration);
  // Starting the fade cancels the story, which then reports it never finished.
  story.done(false);
  fade.done(true);
  expect(onFinish).toHaveBeenCalledTimes(1);
});

it('leaves a story that is already fading alone', () => {
  mockCanDraw = false;
  start();
  mockNow = SPLASH_TIMELINES.story.fadeOut[0] + 1;
  act(() => jest.advanceTimersByTime(500));
  expect(mockWrites).toEqual(['timing']);
});

it('leaves the Reduce Motion fade alone, or it would never finish', () => {
  mockCanDraw = false;
  start('fade');
  act(() => jest.advanceTimersByTime(500));
  expect(mockWrites).toEqual(['timing']);
});
