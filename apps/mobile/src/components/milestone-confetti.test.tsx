import React from 'react';
import { act, create } from 'react-test-renderer';
import { MilestoneConfetti } from './milestone-confetti';

const mockTiming = jest.fn(
  (
    target: number,
    config: { reduceMotion?: string },
    callback?: (finished: boolean) => void,
  ) => {
    mockFinish = callback;
    return { target, config };
  },
);
let mockFinish: ((finished: boolean) => void) | undefined;

jest.mock('react-native-reanimated', () => {
  const { useRef } = jest.requireActual<typeof import('react')>('react');
  return {
    useSharedValue: (value: number) => useRef({ value }).current,
    useDerivedValue: (compute: () => unknown) => compute(),
    cancelAnimation: jest.fn(),
    withDelay: (_delay: number, animation: unknown) => animation,
    withTiming: (...args: Parameters<typeof mockTiming>) => mockTiming(...args),
    Easing: { linear: 'linear' },
    ReduceMotion: { Never: 'never' },
  };
});
jest.mock('react-native', () => ({
  View: 'View',
  StyleSheet: { absoluteFill: {} },
  useWindowDimensions: () => ({ width: 390, height: 844 }),
}));
let mockCanDraw = true;
jest.mock('~/lib/skiaGpu', () => ({ useCanDrawSkia: () => mockCanDraw }));
jest.mock('react-native-worklets', () => ({
  scheduleOnRN: (callback: () => void) => callback(),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('react-native-skia', () => {
  const builder = () => {
    const self: Record<string, unknown> = {};
    for (const name of ['addRRect', 'addCircle', 'addRect', 'moveTo', 'lineTo']) {
      self[name] = () => self;
    }
    self.build = () => ({});
    return self;
  };
  const canvas = {
    save: jest.fn(),
    restore: jest.fn(),
    translate: jest.fn(),
    rotate: jest.fn(),
    scale: jest.fn(),
    drawPath: jest.fn(),
  };
  return {
    Canvas: 'Canvas',
    Picture: 'Picture',
    StrokeCap: { Round: 1 },
    createPicture: (draw: (c: typeof canvas) => void) => {
      draw(canvas);
      return { drawn: canvas.drawPath.mock.calls.length };
    },
    Skia: {
      PathBuilder: { Make: builder },
      Path: { MakeFromSVGString: () => ({}), Stroke: () => ({}) },
      RRectXY: () => ({}),
      XYWHRect: () => ({}),
      Paint: () => ({
        setAntiAlias: jest.fn(),
        setColor: jest.fn(),
        setAlphaf: jest.fn(),
      }),
      Color: (color: string) => color,
    },
  };
});

const CARD = { x: 16, y: 200, width: 358, height: 470 };

beforeEach(() => {
  jest.clearAllMocks();
  mockFinish = undefined;
});

function render(still: boolean, onFinish = jest.fn()) {
  let root!: ReturnType<typeof create>;
  act(() => {
    root = create(
      <MilestoneConfetti
        card={CARD}
        themeId="christmas"
        journaledDays={100}
        still={still}
        onFinish={onFinish}
      />,
    );
  });
  return { root, onFinish };
}

test('Reduce Motion draws a still scatter and never animates', () => {
  const { root, onFinish } = render(true);
  expect(mockTiming).not.toHaveBeenCalled();
  expect(onFinish).not.toHaveBeenCalled();
  const picture = root.root.findByType('Picture' as never).props.picture as {
    drawn: number;
  };
  expect(picture.drawn).toBeGreaterThan(0);
});

test('the burst plays even when the system would skip animations', () => {
  const { onFinish } = render(false);
  expect(mockTiming).toHaveBeenCalledTimes(1);
  expect(mockTiming.mock.calls[0]![1].reduceMotion).toBe('never');
  act(() => mockFinish?.(true));
  expect(onFinish).toHaveBeenCalledTimes(1);
});

test('an interrupted burst does not report that it finished', () => {
  const { onFinish } = render(false);
  act(() => mockFinish?.(false));
  expect(onFinish).not.toHaveBeenCalled();
});

it('draws and times nothing on a phone Skia cannot draw on', () => {
  mockCanDraw = false;
  mockTiming.mockClear();
  let tree!: ReturnType<typeof create>;
  act(() => {
    tree = create(
      <MilestoneConfetti
        card={{ x: 20, y: 200, width: 350, height: 300 }}
        themeId="light"
        journaledDays={7}
        still={false}
      />,
    );
  });
  mockCanDraw = true;
  expect(tree.toJSON()).toBeNull();
  expect(mockTiming).not.toHaveBeenCalled();
});
