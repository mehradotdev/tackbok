type AppIconModuleExports = typeof import('./index');

type NativeModule = {
  registeredIcons?: readonly string[];
  getAppIconName: jest.Mock<Promise<string | null>, [readonly string[]]>;
  setAppIcon: jest.Mock<Promise<void>, [string | null, readonly string[]]>;
  setAppIconOnLeave?: jest.Mock<Promise<void>, [string | null, readonly string[]]>;
  cancelAppIconOnLeave?: jest.Mock<Promise<void>, []>;
};

function load({
  native,
  appVariant = 'production',
  os = 'android',
}: {
  native: NativeModule | null;
  appVariant?: 'beta' | 'production';
  os?: 'android' | 'ios';
}): AppIconModuleExports {
  let loaded: AppIconModuleExports | undefined;
  jest.isolateModules(() => {
    jest.doMock('react-native', () => ({ Platform: { OS: os } }));
    jest.doMock('expo', () => ({ requireOptionalNativeModule: () => native }));
    jest.doMock('expo-constants', () => ({
      __esModule: true,
      default: { expoConfig: { extra: { appVariant } } },
    }));
    loaded = jest.requireActual<AppIconModuleExports>('./index');
  });
  return loaded!;
}

/** A native module that reads back the icon it was last given. */
function fakeNative(registeredIcons?: readonly string[]): NativeModule {
  let selected: string | null = null;
  return {
    registeredIcons,
    getAppIconName: jest.fn(async (_icons: readonly string[]) => selected),
    setAppIcon: jest.fn(async (name: string | null, _icons: readonly string[]) => {
      selected = name;
    }),
  };
}

afterEach(() => {
  jest.resetModules();
});

test('only Android asks before changing, because the app closes there', () => {
  expect(load({ native: fakeNative() }).appIconChangeClosesApp).toBe(true);
  expect(load({ native: fakeNative(), os: 'ios' }).appIconChangeClosesApp).toBe(false);
});

// The alternates of the first icon picker, before Christmas (2.0.0) and KitchenWiz (2.0.1).
const ORIGINAL_ICONS = [
  'Sage',
  'Midnight',
  'Ocean',
  'Terracotta',
  'Rose',
  'Plum',
  'Blueprint',
];

test.each([
  [
    'a current Android binary',
    [...ORIGINAL_ICONS, 'Christmas', 'KitchenWiz'],
    [...ORIGINAL_ICONS, 'Christmas', 'KitchenWiz'],
  ],
  [
    'the 2.0.0 Android binary',
    [...ORIGINAL_ICONS, 'Christmas'],
    [...ORIGINAL_ICONS, 'Christmas'],
  ],
  // Built before registeredIcons existed: only the original icons, never later ones.
  ['an older Android binary', undefined, ORIGINAL_ICONS],
])(
  'production on %s offers the icons it has, with Classic as the bundled default',
  async (_case, registeredIcons, icons) => {
    const native = fakeNative(registeredIcons);
    const { APP_ICON_CHOICES, useAppIconStore } = load({ native });
    const { refresh, setIcon } = useAppIconStore.getState();

    expect(APP_ICON_CHOICES).toEqual(['Classic', ...icons]);
    await refresh();
    expect(useAppIconStore.getState().current).toBe('Classic');

    await setIcon('Blueprint');
    expect(native.setAppIcon).toHaveBeenLastCalledWith('Blueprint', icons);
    expect(useAppIconStore.getState().current).toBe('Blueprint');
    await setIcon('Classic');
    expect(native.setAppIcon).toHaveBeenLastCalledWith(null, icons);
    expect(useAppIconStore.getState().current).toBe('Classic');
  },
);

// 2.0.0 on iOS: no registeredIcons. Christmas is in the binary, KitchenWiz isn't.
test('an older iOS binary offers exactly the icons 2.0.0 shipped', () => {
  const { APP_ICON_CHOICES } = load({ native: fakeNative(), os: 'ios' });
  expect(APP_ICON_CHOICES).toEqual(['Classic', ...ORIGINAL_ICONS, 'Christmas']);
});

test('an older iOS beta binary keeps Classic and never offers KitchenWiz', () => {
  const { APP_ICON_CHOICES } = load({
    native: fakeNative(),
    os: 'ios',
    appVariant: 'beta',
  });
  expect(APP_ICON_CHOICES).toEqual(['Classic', ...ORIGINAL_ICONS, 'Christmas']);
});

test('a current iOS binary offers the KitchenWiz icon', () => {
  const native = fakeNative([...ORIGINAL_ICONS, 'Christmas', 'KitchenWiz']);
  const { APP_ICON_CHOICES } = load({ native, os: 'ios' });
  expect(APP_ICON_CHOICES).toEqual([
    'Classic',
    ...ORIGINAL_ICONS,
    'Christmas',
    'KitchenWiz',
  ]);
});

test('iOS offers only the icons the binary registered', async () => {
  const native = fakeNative(['Sage', 'Ocean']);
  const { APP_ICON_CHOICES, useAppIconStore } = load({ native, os: 'ios' });

  expect(APP_ICON_CHOICES).toEqual(['Classic', 'Sage', 'Ocean']);
  await useAppIconStore.getState().setIcon('Ocean');
  expect(native.setAppIcon).toHaveBeenLastCalledWith('Ocean', ['Sage', 'Ocean']);
});

test.each(['android', 'ios'] as const)(
  'a beta binary on %s offers every icon, with Blueprint as the bundled default',
  async (os) => {
    const { BETA_ALTERNATE_APP_ICONS } = load({ native: null });
    const native = fakeNative(BETA_ALTERNATE_APP_ICONS);
    const { APP_ICON_CHOICES, useAppIconStore } = load({
      native,
      appVariant: 'beta',
      os,
    });
    const { refresh, setIcon } = useAppIconStore.getState();

    expect([...APP_ICON_CHOICES].sort()).toEqual([...BETA_ALTERNATE_APP_ICONS].sort());
    // A fresh install uses the bundled default.
    expect(useAppIconStore.getState().current).toBe('Blueprint');
    await refresh();
    expect(useAppIconStore.getState().current).toBe('Blueprint');

    await setIcon('Classic');
    expect(native.setAppIcon).toHaveBeenLastCalledWith(
      'Classic',
      BETA_ALTERNATE_APP_ICONS,
    );
    expect(useAppIconStore.getState().current).toBe('Classic');

    await setIcon('Blueprint');
    expect(native.setAppIcon).toHaveBeenLastCalledWith(null, BETA_ALTERNATE_APP_ICONS);
    expect(useAppIconStore.getState().current).toBe('Blueprint');
  },
);

test('Android offers only the icons the binary registered', async () => {
  const native = fakeNative(['Sage', 'Ocean']);
  const { APP_ICON_CHOICES, useAppIconStore } = load({ native, appVariant: 'beta' });

  // The bundled default is always offered.
  expect(APP_ICON_CHOICES).toEqual(['Sage', 'Ocean', 'Blueprint']);
  await useAppIconStore.getState().setIcon('Ocean');
  expect(native.setAppIcon).toHaveBeenLastCalledWith('Ocean', ['Sage', 'Ocean']);
});

test('an older Android beta binary keeps the icons it was built with', async () => {
  // Built before the Classic alternate: no registeredIcons.
  const native = fakeNative();
  const { APP_ICON_CHOICES, useAppIconStore } = load({
    native,
    appVariant: 'beta',
  });

  expect(APP_ICON_CHOICES).toEqual(ORIGINAL_ICONS);
  await useAppIconStore.getState().setIcon('Plum');
  expect(native.setAppIcon).toHaveBeenLastCalledWith('Plum', ORIGINAL_ICONS);
});

test.each(['Blueprint', 'Retired'])(
  'beta reads the %s icon as Blueprint',
  async (name) => {
    const native = fakeNative();
    native.getAppIconName.mockResolvedValue(name);
    const { useAppIconStore } = load({ native, appVariant: 'beta' });

    await useAppIconStore.getState().refresh();
    expect(useAppIconStore.getState().current).toBe('Blueprint');
  },
);

test('a rejected change keeps the current icon', async () => {
  const native = fakeNative();
  native.setAppIcon.mockRejectedValueOnce(new Error('No such icon'));
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  const { useAppIconStore } = load({ native });

  await useAppIconStore.getState().setIcon('Rose');
  expect(useAppIconStore.getState().current).toBe('Classic');
  expect(useAppIconStore.getState().isChanging).toBe(false);
  warn.mockRestore();
});

test('without the native module nothing changes', async () => {
  const { useAppIconStore, supportsAlternateIcons } = load({ native: null });

  expect(supportsAlternateIcons).toBe(false);
  await useAppIconStore.getState().setIcon('Sage');
  expect(useAppIconStore.getState().current).toBe('Classic');
});

/** A newer Android binary that can switch once the user leaves the app. */
function fakeNativeWithLeave(): Required<NativeModule> {
  return {
    ...fakeNative(),
    registeredIcons: [
      'Sage',
      'Midnight',
      'Ocean',
      'Terracotta',
      'Rose',
      'Plum',
      'Blueprint',
    ],
    setAppIconOnLeave: jest.fn(
      async (_name: string | null, _icons: readonly string[]) => {},
    ),
    cancelAppIconOnLeave: jest.fn(async () => {}),
  };
}

test('onboarding offers icons on iOS and on Android binaries that can wait', () => {
  expect(load({ native: fakeNative(), os: 'ios' }).canChooseIconInOnboarding).toBe(true);
  expect(load({ native: fakeNative() }).canChooseIconInOnboarding).toBe(false);
  expect(load({ native: fakeNativeWithLeave() }).canChooseIconInOnboarding).toBe(true);
  expect(load({ native: null, os: 'ios' }).canChooseIconInOnboarding).toBe(false);
});

test('iOS switches the onboarding choice straight away', async () => {
  const native = fakeNative();
  const { useAppIconStore } = load({ native, os: 'ios' });

  await useAppIconStore.getState().chooseInOnboarding('Ocean');
  expect(native.setAppIcon).toHaveBeenLastCalledWith('Ocean', expect.any(Array));
  expect(useAppIconStore.getState()).toMatchObject({ current: 'Ocean', pending: null });
});

test('Android keeps the onboarding choice until it is handed over, never switching', async () => {
  const native = fakeNativeWithLeave();
  const { useAppIconStore } = load({ native });
  const store = () => useAppIconStore.getState();

  await store().chooseInOnboarding('Plum');
  expect(store()).toMatchObject({ current: 'Classic', pending: 'Plum' });
  // Picking the current icon again drops the choice.
  await store().chooseInOnboarding('Classic');
  expect(store().pending).toBeNull();
  await store().chooseInOnboarding('Rose');
  expect(native.setAppIcon).not.toHaveBeenCalled();
  expect(native.setAppIconOnLeave).not.toHaveBeenCalled();

  await store().syncPendingOnLeave(false);
  expect(native.setAppIconOnLeave).not.toHaveBeenCalled();

  await store().syncPendingOnLeave(true);
  expect(native.setAppIconOnLeave).toHaveBeenLastCalledWith('Rose', expect.any(Array));
  expect(native.setAppIcon).not.toHaveBeenCalled();
});

test('a replayed or reset onboarding cancels a switch still waiting', async () => {
  const native = fakeNativeWithLeave();
  const { useAppIconStore } = load({ native });
  const store = () => useAppIconStore.getState();

  await store().chooseInOnboarding('Plum');
  await store().syncPendingOnLeave(true);
  native.cancelAppIconOnLeave.mockClear();

  await store().syncPendingOnLeave(false);
  expect(native.cancelAppIconOnLeave).toHaveBeenCalledTimes(1);
  // The choice is kept, so finishing onboarding again queues it again.
  expect(store().pending).toBe('Plum');
});

test('Android clears the waiting choice once the icon has switched', async () => {
  const native = fakeNativeWithLeave();
  const { useAppIconStore } = load({ native });

  await useAppIconStore.getState().chooseInOnboarding('Sage');
  native.getAppIconName.mockResolvedValue('Sage');
  await useAppIconStore.getState().refresh();
  expect(useAppIconStore.getState()).toMatchObject({ current: 'Sage', pending: null });
});

test('a later change in Settings replaces the waiting choice', async () => {
  const native = fakeNativeWithLeave();
  const { useAppIconStore } = load({ native });

  await useAppIconStore.getState().chooseInOnboarding('Sage');
  await useAppIconStore.getState().setIcon('Ocean');
  expect(native.cancelAppIconOnLeave).toHaveBeenCalled();
  expect(useAppIconStore.getState()).toMatchObject({ current: 'Ocean', pending: null });
});
