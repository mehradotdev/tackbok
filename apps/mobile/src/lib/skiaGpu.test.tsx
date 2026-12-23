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

/** The module as a fresh app launch sees it, with a component that uses it. */
function launch(available: boolean) {
  mockAvailable = available;
  mockProbe.mockClear();
  jest.resetModules();
  const { act, create } =
    jest.requireActual<typeof import('react-test-renderer')>('react-test-renderer');
  const { canDrawSkia, useCanDrawSkia } =
    jest.requireActual<typeof import('./skiaGpu')>('./skiaGpu');
  const renders: boolean[] = [];
  const Probe = () => {
    const canDraw = useCanDrawSkia();
    renders.push(canDraw);
    return String(canDraw);
  };
  let tree!: ReactTestRenderer;
  act(() => {
    tree = create(<Probe />);
  });
  return {
    act,
    canDrawSkia,
    renders,
    shown: () => tree.toJSON() as unknown as string,
  };
}

it('leaves the GPU alone until asked, then tells every component', () => {
  const { act, canDrawSkia, shown } = launch(false);
  expect(shown()).toBe('true');
  expect(mockProbe).not.toHaveBeenCalled();
  act(() => void canDrawSkia());
  expect(shown()).toBe('false');
});

it('renders nothing again on a phone with a GPU', () => {
  const { act, canDrawSkia, renders } = launch(true);
  act(() => void canDrawSkia());
  expect(renders).toEqual([true]);
});

it('keeps a yes while Skia replaces a lost GPU', () => {
  const { act, canDrawSkia, shown } = launch(true);
  act(() => void canDrawSkia());
  mockAvailable = false;
  act(() => expect(canDrawSkia()).toBe(true));
  expect(shown()).toBe('true');
});

it('takes back a no once a GPU that was lost has been replaced', async () => {
  const { act, canDrawSkia, shown } = launch(false);
  act(() => void canDrawSkia());
  expect(shown()).toBe('false');
  mockAvailable = true;
  await act(async () => mockReplaced());
  expect(shown()).toBe('true');
});
