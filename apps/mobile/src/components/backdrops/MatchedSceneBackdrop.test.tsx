import React from 'react';
import { I18nManager, StyleSheet } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { MatchedSceneBackdrop } from './MatchedSceneBackdrop';
import {
  clearHomeSceneRect,
  setHomeSceneRect,
  useHomeSceneRect,
} from './home-scene-rect';

jest.mock('react-native', () => ({
  View: 'View',
  I18nManager: { isRTL: false, doLeftAndRightSwapInRTL: true },
  useWindowDimensions: () => ({ width: 900, height: 400 }),
  StyleSheet: {
    absoluteFill: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  },
}));
jest.mock('./ThemeBackdrop', () => ({ ThemeBackdrop: 'ThemeBackdrop' }));

/** Home's timeline, as the rect's owner. */
const home = {};
let root: ReactTestRenderer;
afterEach(() => {
  I18nManager.isRTL = false;
  act(() => root?.unmount());
  act(() => clearHomeSceneRect(home));
});

function render() {
  act(() => {
    root = create(<MatchedSceneBackdrop />);
  });
}
const outerStyle = () => root.root.findAllByType('View' as never)[0].props.style;
const backdrop = () => root.root.findByType('ThemeBackdrop' as never).props;

it("sits where Home's scene is and skips the reveal over it", () => {
  act(() =>
    setHomeSceneRect({ x: 0, y: 120, width: 400, height: 700, windowWidth: 900 }, home),
  );
  render();
  expect(outerStyle()).toMatchObject({ left: 0, width: 400, top: 120, height: 700 });
  expect(backdrop().reveal).toBe(false);
});

it("follows Home's scene when Home lays out again", () => {
  act(() =>
    setHomeSceneRect({ x: 0, y: 120, width: 400, height: 700, windowWidth: 900 }, home),
  );
  render();
  act(() =>
    setHomeSceneRect({ x: 44, y: 60, width: 760, height: 330, windowWidth: 900 }, home),
  );
  expect(outerStyle()).toMatchObject({ left: 44, width: 760, top: 60, height: 330 });
});

it("fills the screen and keeps the reveal without Home's scene", () => {
  render();
  expect(outerStyle()).toBe(StyleSheet.absoluteFill);
  expect(backdrop().reveal).toBe(true);
  // Home laying out later moves the scene but keeps the reveal, so the scene
  // isn't remounted on a new surface.
  act(() =>
    setHomeSceneRect({ x: 0, y: 120, width: 400, height: 700, windowWidth: 900 }, home),
  );
  expect(outerStyle()).toMatchObject({ top: 120, height: 700 });
  expect(backdrop().reveal).toBe(true);
});

it('mirrors the left offset in RTL, where `left` is the right edge', () => {
  I18nManager.isRTL = true;
  act(() =>
    setHomeSceneRect({ x: 0, y: 60, width: 852, height: 340, windowWidth: 900 }, home),
  );
  render();
  // Physically at x 0..852 of a 900-wide window: 48 from the right edge.
  expect(outerStyle()).toMatchObject({ left: 48, width: 852 });
});

it('goes back to filling the screen when Home clears its rect', () => {
  act(() =>
    setHomeSceneRect({ x: 0, y: 120, width: 400, height: 700, windowWidth: 900 }, home),
  );
  render();
  act(() => clearHomeSceneRect(home));
  expect(outerStyle()).toBe(StyleSheet.absoluteFill);
  // Still no reveal: switching it would remount the scene on a new surface.
  expect(backdrop().reveal).toBe(false);
});

it('fills the screen when the window has resized since Home measured', () => {
  // Measured in portrait; a covered Home doesn't lay out again after rotating.
  act(() =>
    setHomeSceneRect({ x: 0, y: 120, width: 400, height: 700, windowWidth: 400 }, home),
  );
  render();
  expect(outerStyle()).toBe(StyleSheet.absoluteFill);
});

it('re-renders only when the rect changes', () => {
  let renders = 0;
  function Probe() {
    useHomeSceneRect();
    renders++;
    return null;
  }
  act(() =>
    setHomeSceneRect({ x: 0, y: 120, width: 400, height: 700, windowWidth: 900 }, home),
  );
  act(() => {
    root = create(<Probe />);
  });
  const first = renders;
  act(() =>
    setHomeSceneRect({ x: 0, y: 120, width: 400, height: 700, windowWidth: 900 }, home),
  );
  expect(renders).toBe(first);
  act(() =>
    setHomeSceneRect({ x: 0, y: 121, width: 400, height: 700, windowWidth: 900 }, home),
  );
  expect(renders).toBe(first + 1);
});

it("doesn't let an unmounting timeline clear a newer one's rect", () => {
  const newer = {};
  act(() =>
    setHomeSceneRect({ x: 0, y: 120, width: 400, height: 700, windowWidth: 900 }, newer),
  );
  render();
  act(() => clearHomeSceneRect(home));
  expect(outerStyle()).toMatchObject({ top: 120, height: 700 });
  act(() => clearHomeSceneRect(newer));
});
