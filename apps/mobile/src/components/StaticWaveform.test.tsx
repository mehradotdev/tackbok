import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { StaticWaveform } from './StaticWaveform';

const mockPaths = jest.fn();
jest.mock('~/lib/skiaGpu', () => ({ useCanDrawSkia: () => false }));
jest.mock('react-native', () => ({ View: 'View' }));
jest.mock('react-native-gesture-handler', () => {
  const gesture = {
    onEnd: () => gesture,
    onUpdate: () => gesture,
    minDistance: () => gesture,
  };
  return { Gesture: { Tap: () => gesture, Pan: () => gesture, Race: () => gesture } };
});
jest.mock('react-native-worklets', () => ({ scheduleOnRN: () => {} }));
jest.mock('react-native-skia', () => ({
  Canvas: 'Canvas',
  Skia: { PathBuilder: { Make: () => mockPaths() } },
}));

it('draws the bars as views, coloured up to the playhead, where Skia cannot draw', () => {
  let tree!: ReactTestRenderer;
  act(() => {
    tree = create(
      <StaticWaveform
        amplitudes={[0.2, 1, 0.5, 0.1]}
        activeColor="played"
        inactiveColor="left"
        height={40}
        progress={0.5}
      />,
    );
  });
  // 48 points hold ten 3 pt bars with 2 pt gaps.
  act(() =>
    tree.root
      .findAllByType('View' as never)[0]
      .props.onLayout({ nativeEvent: { layout: { width: 48 } } }),
  );
  const bars = tree.root
    .findAllByType('View' as never)
    .map((view) => view.props.style)
    .filter((style) => style.backgroundColor);
  expect(bars).toHaveLength(10);
  expect(bars.map((bar) => bar.left)).toEqual([0, 5, 10, 15, 20, 25, 30, 35, 40, 45]);
  expect(bars.filter((bar) => bar.backgroundColor === 'played')).toHaveLength(5);
  for (const bar of bars) {
    expect(bar.height).toBeGreaterThanOrEqual(3);
    expect(bar.height).toBeLessThanOrEqual(36);
    // Centred like the canvas's bars.
    expect(bar.top + bar.height / 2).toBeCloseTo(20);
  }
  expect(mockPaths).not.toHaveBeenCalled();
});
