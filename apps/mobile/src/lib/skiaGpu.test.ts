const mockGpu = { isAvailable: false };
const mockUseGpu = jest.fn();
jest.mock('react-native-skia', () => ({
  Skia: { gpu: mockGpu },
  useGpu: () => mockUseGpu(),
}));

/** The module as a fresh app launch sees it. */
function launch(isAvailable: boolean) {
  mockGpu.isAvailable = isAvailable;
  let module!: typeof import('./skiaGpu');
  jest.isolateModules(() => {
    module = require('./skiaGpu');
  });
  return module;
}

it('keeps saying no on a phone without a GPU', () => {
  const { canDrawSkia, useCanDrawSkia } = launch(false);
  expect(canDrawSkia()).toBe(false);
  expect(useCanDrawSkia()).toBe(false);
});

it('keeps a yes while Skia replaces a lost GPU', () => {
  const { canDrawSkia, useCanDrawSkia } = launch(true);
  expect(canDrawSkia()).toBe(true);
  mockGpu.isAvailable = false;
  expect(canDrawSkia()).toBe(true);
  expect(useCanDrawSkia()).toBe(true);
});

it('takes a yes that comes later, and renders again for it', () => {
  const { useCanDrawSkia } = launch(false);
  mockUseGpu.mockClear();
  expect(useCanDrawSkia()).toBe(false);
  // Follows useGpu, which renders again once a lost GPU has been replaced.
  expect(mockUseGpu).toHaveBeenCalledTimes(1);
  mockGpu.isAvailable = true;
  expect(useCanDrawSkia()).toBe(true);
});
