it.each([
  ['Android 12', 'android', 31, true],
  ['Android 11, where a fade would hide the scene', 'android', 30, false],
  ['iOS', 'ios', '27.0', false],
] as const)(
  'puts scenes on a surface only from Android 12: %s',
  (_, OS, Version, want) => {
    jest.isolateModules(() => {
      jest.doMock('react-native', () => ({ Platform: { OS, Version } }));
      jest.doMock('react-native-skia', () => ({}));
      const { sceneSurfaceSupported } =
        jest.requireActual<typeof import('./backdrop-surface')>('./backdrop-surface');
      expect(sceneSurfaceSupported()).toBe(want);
    });
  },
);
