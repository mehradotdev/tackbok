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
let mockInsets = { left: 0, right: 0 };
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => mockInsets,
}));
jest.mock('./ThemeBackdrop', () => ({ ThemeBackdrop: 'ThemeBackdrop' }));
let mockSceneOnTop = false;
jest.mock('./scene-on-top', () => ({ isSceneOnTop: () => mockSceneOnTop }));

/** Home's timeline, as the rect's owner. */
const home = {};
let root: ReactTestRenderer;
afterEach(() => {
  mockSceneOnTop = false;
  I18nManager.isRTL = false;
  mockInsets = { left: 0, right: 0 };
  act(() => root?.unmount());
  act(() => clearHomeSceneRect(home));
});

function render() {
  act(() => {
    root = create(<MatchedSceneBackdrop />);
  });
}
/** Measured in the current window (see the react-native mock). */
const rect = (y: number, height: number) => ({
  y,
  height,
  windowWidth: 900,
  windowHeight: 400,
});
const outerStyle = () => root.root.findAllByType('View' as never)[0].props.style;
const backdrop = () => root.root.findByType('ThemeBackdrop' as never).props;

it("sits where Home's scene is and skips the reveal over it", () => {
  mockSceneOnTop = true;
  act(() => setHomeSceneRect(rect(120, 700), home));
  render();
  expect(outerStyle()).toMatchObject({ left: 0, right: 0, top: 120, height: 700 });
  expect(backdrop().reveal).toBe(false);
});

it("follows Home's scene when Home lays out again", () => {
  act(() => setHomeSceneRect(rect(120, 700), home));
  render();
  act(() => setHomeSceneRect(rect(60, 330), home));
  expect(outerStyle()).toMatchObject({ top: 60, height: 330 });
});

it('keeps the reveal over a screen without a scene while Home is only covered', () => {
  // Home → Insights → entry: Home's rect is still set.
  act(() => setHomeSceneRect(rect(120, 700), home));
  render();
  expect(outerStyle()).toMatchObject({ top: 120, height: 700 });
  expect(backdrop().reveal).toBe(true);
});

it("fills the screen and keeps the reveal without Home's scene", () => {
  render();
  expect(outerStyle()).toBe(StyleSheet.absoluteFill);
  expect(backdrop().reveal).toBe(true);
  // Home laying out later moves the scene but keeps the reveal, so the scene
  // isn't remounted on a new surface.
  act(() => setHomeSceneRect(rect(120, 700), home));
  expect(outerStyle()).toMatchObject({ top: 120, height: 700 });
  expect(backdrop().reveal).toBe(true);
});

it('keeps to its own side insets while Home is covered', () => {
  mockInsets = { left: 48, right: 0 };
  act(() => setHomeSceneRect(rect(60, 340), home));
  render();
  expect(outerStyle()).toMatchObject({ left: 48, right: 0 });
  // Turned to the other landscape side; Home doesn't lay out.
  mockInsets = { left: 0, right: 48 };
  act(() => root.update(<MatchedSceneBackdrop />));
  expect(outerStyle()).toMatchObject({ left: 0, right: 48, top: 60, height: 340 });
});

it('swaps the side insets in RTL, where `left` is the right edge', () => {
  I18nManager.isRTL = true;
  mockInsets = { left: 48, right: 0 };
  act(() => setHomeSceneRect(rect(60, 340), home));
  render();
  expect(outerStyle()).toMatchObject({ left: 0, right: 48 });
});

it('goes back to filling the screen when Home clears its rect', () => {
  mockSceneOnTop = true;
  act(() => setHomeSceneRect(rect(120, 700), home));
  render();
  act(() => clearHomeSceneRect(home));
  expect(outerStyle()).toBe(StyleSheet.absoluteFill);
  mockSceneOnTop = false;
  // Still no reveal: switching it would remount the scene on a new surface.
  expect(backdrop().reveal).toBe(false);
});

// A covered Home doesn't lay out again, so its rect is from the old window.
it.each([
  ['rotated', { windowWidth: 400, windowHeight: 900 }],
  ['changed height only', { windowHeight: 800 }],
])('fills the screen when the window has %s since Home measured', (_, measuredIn) => {
  act(() => setHomeSceneRect({ ...rect(60, 340), ...measuredIn }, home));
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
  act(() => setHomeSceneRect(rect(120, 700), home));
  act(() => {
    root = create(<Probe />);
  });
  const first = renders;
  act(() => setHomeSceneRect(rect(120, 700), home));
  expect(renders).toBe(first);
  act(() => setHomeSceneRect(rect(121, 700), home));
  expect(renders).toBe(first + 1);
});

it("doesn't let an unmounting timeline clear a newer one's rect", () => {
  const newer = {};
  act(() => setHomeSceneRect(rect(120, 700), newer));
  render();
  act(() => clearHomeSceneRect(home));
  expect(outerStyle()).toMatchObject({ top: 120, height: 700 });
  act(() => clearHomeSceneRect(newer));
});
