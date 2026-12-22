import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { useHomeSceneRect, type SceneRect } from '~/components/backdrops/home-scene-rect';
import { HomeSceneFrame } from './HomeSceneFrame';

let mockWindow = { width: 900, height: 400 };
jest.mock('react-native', () => ({
  View: 'View',
  Dimensions: { get: () => mockWindow },
}));

/** Shows the rect a pushed scene would get. */
function Probe() {
  return React.createElement('Rect', { rect: useHomeSceneRect() });
}
let root: ReactTestRenderer;
const render = (frame: boolean) => (
  <>
    {frame && <HomeSceneFrame>{null}</HomeSceneFrame>}
    <Probe />
  </>
);
const rect = (): SceneRect | null => root.root.findByType('Rect' as never).props.rect;
const layOut = (layout: { x: number; y: number; width: number; height: number }) =>
  act(() =>
    root.root.findByType('View' as never).props.onLayout({ nativeEvent: { layout } }),
  );

it("keeps Home's rect with the window it was laid out in, until it unmounts", () => {
  act(() => {
    root = create(render(true));
  });
  expect(rect()).toBeNull();
  layOut({ x: 44, y: 60, width: 856, height: 340 });
  expect(rect()).toEqual({
    x: 44,
    y: 60,
    width: 856,
    height: 340,
    windowWidth: 900,
    windowHeight: 400,
  });
  // Turned to the other landscape side: only x moves.
  layOut({ x: 0, y: 60, width: 856, height: 340 });
  expect(rect()).toMatchObject({ x: 0, windowWidth: 900 });
  mockWindow = { width: 400, height: 900 };
  layOut({ x: 0, y: 120, width: 400, height: 780 });
  expect(rect()).toMatchObject({ y: 120, windowWidth: 400, windowHeight: 900 });
  // Search replaces the timeline.
  act(() => root.update(render(false)));
  expect(rect()).toBeNull();
  act(() => root.unmount());
});
