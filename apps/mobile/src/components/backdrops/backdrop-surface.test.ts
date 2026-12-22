function supported(OS: string, Version: number | string, isAvailable: boolean) {
  const readGpu = jest.fn(() => ({ isAvailable }));
  let result: boolean | undefined;
  jest.isolateModules(() => {
    jest.doMock('react-native', () => ({ Platform: { OS, Version } }));
    jest.doMock('react-native-skia', () => ({
      Skia: Object.defineProperty({}, 'gpu', { get: readGpu }),
    }));
    const surface =
      jest.requireActual<typeof import('./backdrop-surface')>('./backdrop-surface');
    surface.sceneSurfaceSupported();
    result = surface.sceneSurfaceSupported();
  });
  return { result, gpuReads: readGpu.mock.calls.length };
}

it('puts scenes on a surface from Android 12 with a GPU, asking until it is there', () => {
  expect(supported('android', 31, true)).toEqual({ result: true, gpuReads: 1 });
});

it.each([
  ['Android 11, where a fade would hide the scene', 'android', 30, true, 0],
  ['iOS', 'ios', '27.0', true, 0],
  ['a phone without a GPU, where it would stay black', 'android', 31, false, 2],
] as const)('keeps the normal canvas on %s', (_, os, version, gpu, gpuReads) => {
  expect(supported(os, version, gpu)).toEqual({ result: false, gpuReads });
});
