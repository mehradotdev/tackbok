import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import Home from '~/app/index';

let mockOnboarded = true;
let mockUpdatedFromOne = true;

jest.mock('~/lib/settings', () => ({
  useSettingsStore: (select: (s: { hasCompletedOnboarding: boolean }) => unknown) =>
    select({ hasCompletedOnboarding: mockOnboarded }),
}));
jest.mock('~/lib/appVersion', () => ({
  appUpdatedFromBefore: (major: number) => major === 2 && mockUpdatedFromOne,
}));
jest.mock('expo-router', () => ({ Redirect: 'Redirect' }));
jest.mock('~/screens/home', () => 'HomeScreen');
jest.mock('./WelcomeBackScreen', () => ({ WelcomeBackScreen: 'WelcomeBackScreen' }));

function render() {
  let renderer!: ReactTestRenderer;
  act(() => {
    renderer = create(<Home />);
  });
  return renderer;
}

test('people updating from 1.x see the welcome show, then Home on Continue', () => {
  const renderer = render();
  const welcomeBack = renderer.root.findByType('WelcomeBackScreen' as never);
  act(() => {
    (welcomeBack.props as { onContinue: () => void }).onContinue();
  });
  expect(renderer.root.findAllByType('WelcomeBackScreen' as never)).toHaveLength(0);
  expect(renderer.root.findAllByType('HomeScreen' as never)).toHaveLength(1);
});

test('everyone else opens straight on Home', () => {
  mockUpdatedFromOne = false;
  const renderer = render();
  expect(renderer.root.findAllByType('HomeScreen' as never)).toHaveLength(1);
  expect(renderer.root.findAllByType('WelcomeBackScreen' as never)).toHaveLength(0);
});

test('a fresh install goes to onboarding', () => {
  mockOnboarded = false;
  mockUpdatedFromOne = false;
  const renderer = render();
  expect(renderer.root.findAllByType('Redirect' as never)).toHaveLength(1);
});
