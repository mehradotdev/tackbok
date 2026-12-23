import type { ReactTestRenderer } from 'react-test-renderer';

const mockProbe = jest.fn();
let mockReplaced: () => void;
let mockAvailable = true;
jest.mock('react-native-skia', () => ({
  Skia: {
    get gpu() {
      mockProbe();
      return {
        isAvailable: mockAvailable,
        lost: new Promise<void>((resolve) => {
          mockReplaced = resolve;
        }),
      };
    },
  },
}));

let idle: (() => void)[] = [];

/** The module as a fresh app launch sees it, with a component that uses it. */
function launch({ available, splash }: { available: boolean; splash: boolean }) {
  mockAvailable = available;
  mockProbe.mockClear();
  idle = [];
  global.requestIdleCallback = ((callback: () => void) =>
    idle.push(callback)) as unknown as typeof requestIdleCallback;
  global.cancelIdleCallback = () => {};
  jest.resetModules();
  const { act, create } = jest.requireActual('react-test-renderer');
  const { canDrawSkia, useCanDrawSkia } =
    require('./skiaGpu') as typeof import('./skiaGpu');
  const { useSplashActive } = require('./splash') as typeof import('./splash');
  useSplashActive.setState({ active: splash });
  const Probe = () => String(useCanDrawSkia());
  let tree!: ReactTestRenderer;
  act(() => {
    tree = create(<Probe />);
  });
  return {
    act: act as (run: () => unknown) => Promise<void>,
    canDrawSkia,
    useSplashActive,
    shown: () => tree.toJSON() as unknown as string,
  };
}

it('never touches the GPU while the app launches', async () => {
  const { act, canDrawSkia, shown } = launch({ available: false, splash: true });
  expect(shown()).toBe('true');
  expect(mockProbe).not.toHaveBeenCalled();
  expect(idle).toHaveLength(0);
  // The launch animation asks, and every component hears the answer.
  await act(async () => canDrawSkia());
  expect(shown()).toBe('false');
});

it('asks once the app is idle when there is no launch animation', async () => {
  const { act, shown } = launch({ available: false, splash: false });
  expect(mockProbe).not.toHaveBeenCalled();
  await act(async () => idle.forEach((run) => run()));
  expect(shown()).toBe('false');
});

it('keeps a yes while Skia replaces a lost GPU', async () => {
  const { act, canDrawSkia, shown } = launch({ available: true, splash: true });
  await act(async () => canDrawSkia());
  mockAvailable = false;
  await act(async () => expect(canDrawSkia()).toBe(true));
  expect(shown()).toBe('true');
});

it('takes back a no once a GPU that was lost has been replaced', async () => {
  const { act, canDrawSkia, shown } = launch({ available: false, splash: true });
  await act(async () => canDrawSkia());
  expect(shown()).toBe('false');
  mockAvailable = true;
  await act(async () => mockReplaced());
  expect(shown()).toBe('true');
});
