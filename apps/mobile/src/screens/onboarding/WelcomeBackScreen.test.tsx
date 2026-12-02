import type { ReactTestRenderer } from 'react-test-renderer';

let mockOnboarded = true;
let mockUpdatedFromOne = true;
const mockSetHasSeenHomeCoachMarks = jest.fn();

jest.mock('~/lib/settings', () => {
  const useSettingsStore = (
    select: (s: { hasCompletedOnboarding: boolean }) => unknown,
  ) => select({ hasCompletedOnboarding: mockOnboarded });
  useSettingsStore.getState = () => ({
    setHasSeenHomeCoachMarks: mockSetHasSeenHomeCoachMarks,
  });
  return { useSettingsStore };
});
// Like the real one, it stays true for the whole launch, however often asked.
jest.mock('~/lib/appVersion', () => ({
  appUpdatedFromBefore: (major: number) => major === 2 && mockUpdatedFromOne,
}));
jest.mock('expo-router', () => ({ Redirect: 'Redirect' }));
jest.mock('~/screens/home', () => 'HomeScreen');
jest.mock('./WelcomeBackScreen', () => ({ WelcomeBackScreen: 'WelcomeBackScreen' }));

/** Starts a fresh JS runtime; `open` mounts the index route on it. */
function launch() {
  let Home!: typeof import('~/app/index').default;
  let renderer!: typeof import('react-test-renderer');
  // The isolated registry gets its own React, so render with the same copy.
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    Home = require('~/app/index').default;
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    renderer = require('react-test-renderer');
  });
  function open() {
    let root!: ReactTestRenderer;
    renderer.act(() => {
      root = renderer.create(<Home />);
    });
    return root;
  }
  return { open, act: renderer.act };
}

const count = (root: ReactTestRenderer, type: string) =>
  root.root.findAllByType(type as never).length;

beforeEach(() => {
  mockSetHasSeenHomeCoachMarks.mockClear();
  mockOnboarded = true;
  mockUpdatedFromOne = true;
});

test('people updating from 1.x see the welcome show, then Home and its tips on Continue', () => {
  const { open, act } = launch();
  const root = open();
  const welcomeBack = root.root.findByType('WelcomeBackScreen' as never);
  // Due as soon as the greeting shows, so closing the app there keeps them due.
  expect(mockSetHasSeenHomeCoachMarks.mock.calls).toEqual([[false]]);
  act(() => {
    (welcomeBack.props as { onContinue: () => void }).onContinue();
  });
  expect(count(root, 'WelcomeBackScreen')).toBe(0);
  expect(count(root, 'HomeScreen')).toBe(1);
  expect(mockSetHasSeenHomeCoachMarks.mock.calls).toEqual([[false]]);
});

test('replaying onboarding on that launch ends on Home, not a second greeting', () => {
  const { open, act } = launch();
  const first = open();
  act(() => first.unmount());
  const again = open();
  expect(count(again, 'WelcomeBackScreen')).toBe(0);
  expect(count(again, 'HomeScreen')).toBe(1);
});

test('everyone else opens straight on Home', () => {
  mockUpdatedFromOne = false;
  const root = launch().open();
  expect(count(root, 'HomeScreen')).toBe(1);
  expect(count(root, 'WelcomeBackScreen')).toBe(0);
  expect(mockSetHasSeenHomeCoachMarks).not.toHaveBeenCalled();
});

test('a fresh install goes to onboarding', () => {
  mockOnboarded = false;
  mockUpdatedFromOne = false;
  const root = launch().open();
  expect(count(root, 'Redirect')).toBe(1);
});
