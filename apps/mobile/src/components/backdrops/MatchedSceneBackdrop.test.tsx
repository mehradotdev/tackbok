import React from 'react';
import { StyleSheet } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { MatchedSceneBackdrop } from './MatchedSceneBackdrop';
import { setHomeSceneRect } from './home-scene-rect';

jest.mock('react-native', () => ({
  View: 'View',
  StyleSheet: {
    absoluteFill: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  },
}));
jest.mock('./ThemeBackdrop', () => ({ ThemeBackdrop: 'ThemeBackdrop' }));

let root: ReactTestRenderer;
afterEach(() => {
  act(() => root?.unmount());
  act(() => setHomeSceneRect(null));
});

function render() {
  act(() => {
    root = create(<MatchedSceneBackdrop />);
  });
}
const outerStyle = () => root.root.findAllByType('View' as never)[0].props.style;
const backdrop = () => root.root.findByType('ThemeBackdrop' as never).props;

it("sits where Home's scene is and skips the reveal over it", () => {
  act(() => setHomeSceneRect({ x: 0, y: 120, width: 400, height: 700 }));
  render();
  expect(outerStyle()).toMatchObject({ left: 0, width: 400, top: 120, height: 700 });
  expect(backdrop().reveal).toBe(false);
});

it("follows Home's scene when Home lays out again", () => {
  act(() => setHomeSceneRect({ x: 0, y: 120, width: 400, height: 700 }));
  render();
  act(() => setHomeSceneRect({ x: 44, y: 60, width: 760, height: 330 }));
  expect(outerStyle()).toMatchObject({ left: 44, width: 760, top: 60, height: 330 });
});

it("fills the screen and keeps the reveal without Home's scene", () => {
  render();
  expect(outerStyle()).toBe(StyleSheet.absoluteFill);
  expect(backdrop().reveal).toBe(true);
  // Home laying out later moves the scene but keeps the reveal, so the scene
  // isn't remounted on a new surface.
  act(() => setHomeSceneRect({ x: 0, y: 120, width: 400, height: 700 }));
  expect(outerStyle()).toMatchObject({ top: 120, height: 700 });
  expect(backdrop().reveal).toBe(true);
});
