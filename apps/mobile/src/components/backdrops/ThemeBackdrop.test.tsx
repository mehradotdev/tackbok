import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { ThemeBackdrop } from './ThemeBackdrop';

let mockCanDraw = true;
jest.mock('~/lib/skiaGpu', () => ({ useCanDrawSkia: () => mockCanDraw }));
jest.mock('~/lib/settings', () => ({
  useSettingsStore: (select: (s: { theme: string }) => unknown) =>
    select({ theme: 'christmas' }),
}));
jest.mock('react-native-reanimated', () => ({ useReducedMotion: () => false }));
jest.mock('./FestiveBackdrops', () => ({
  ChristmasBackdrop: 'Scene',
  NewYearBackdrop: 'Scene',
}));
jest.mock('./FriendBackdrops', () => ({}));
jest.mock('./CaminoBackdrop', () => ({}));
jest.mock('./BotanicalBackdrop', () => ({}));
jest.mock('./SkyBackdrop', () => ({}));
jest.mock('./PetBackdrop', () => ({}));

const render = () => {
  let tree!: ReactTestRenderer;
  act(() => {
    tree = create(<ThemeBackdrop />);
  });
  return tree.toJSON();
};

it('mounts the scene only where Skia can draw, so nothing animates elsewhere', () => {
  expect(render()).toMatchObject({ type: 'Scene' });
  mockCanDraw = false;
  expect(render()).toBeNull();
});
