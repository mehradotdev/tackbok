// Render each backdrop's still preview (`<Art preview />`, as the theme picker
// used to draw it) to an image, so the picker shows pictures instead of
// mounting every live Skia scene when it opens (#312: 3–4 s on an Android cold
// start). The images are listed in src/components/backdrops/picker-stills.ts.
//
// It runs the real backdrop components headlessly: react-native-skia's
// headless reconciler with CanvasKit, and small stand-ins for React Native,
// Reanimated, Uniwind and the app stores. Re-run it after changing a backdrop or
// its theme's colours:
//   node scripts/art/render-picker-thumbnails.cjs [outDir] [backdropId…]
const fs = require('fs'),
  path = require('path'),
  Module = require('module');
const root = path.resolve(__dirname, '../../../..');
const src = path.join(root, 'apps/mobile/src');
const ts = require(root + '/node_modules/typescript');
const React = require(root + '/node_modules/react');

// Tile body sizes in points (card width minus its 2 pt borders, by the body's
// height at the default text size): a phone two-column grid and a tablet one.
const SIZES = {
  phone: { width: 176, height: 160, scale: 3 },
  tablet: { width: 380, height: 170, scale: 2 },
};

let headless, Skia;
let currentVars = {};
let layoutSize = { width: 0, height: 0 };
let density = 3;
const settled = new Set();

const sharedValue = (value) => ({ value, _isReanimatedSharedValue: true });

const stubs = {
  'react-native': () => ({
    View: ({ children, onLayout }) => {
      React.useLayoutEffect(() => {
        onLayout?.({ nativeEvent: { layout: { x: 0, y: 0, ...layoutSize } } });
      }, []);
      return React.createElement(React.Fragment, null, children);
    },
    StyleSheet: {
      absoluteFill: {},
      absoluteFillObject: {},
      create: (s) => s,
      hairlineWidth: 1,
    },
    PixelRatio: { get: () => density },
    AppState: {
      currentState: 'active',
      addEventListener: () => ({ remove() {} }),
    },
    Keyboard: { addListener: () => ({ remove() {} }) },
    Platform: { OS: 'ios', select: (o) => o.ios ?? o.default },
  }),
  'react-native-reanimated': () => {
    const identity = (v) => v;
    const easing = new Proxy(() => identity, { get: () => easing });
    return {
      useSharedValue: (v) => React.useRef(sharedValue(v)).current,
      useDerivedValue: (fn) => sharedValue(fn()),
      useAnimatedReaction: () => {},
      useFrameCallback: () => ({ setActive() {}, isActive: false }),
      useReducedMotion: () => true,
      withTiming: identity,
      withSpring: identity,
      withDelay: (_, v) => v,
      withRepeat: identity,
      withSequence: (...v) => v[v.length - 1],
      cancelAnimation: () => {},
      makeMutable: sharedValue,
      Easing: easing,
      ReduceMotion: { Never: 'never', Always: 'always', System: 'system' },
    };
  },
  'react-native-worklets': () => ({
    scheduleOnRN: (fn, ...args) => fn(...args),
    scheduleOnUI: (fn, ...args) => fn(...args),
  }),
  uniwind: () => ({
    useCSSVariable: (names) =>
      Array.isArray(names) ? names.map((n) => currentVars[n]) : currentVars[names],
  }),
  'expo-router': () => ({ useFocusEffect: () => {} }),
  '~/lib/settings': () => {
    const state = {
      festiveTouchesEnabled: false,
      biometricUnlockEnabled: false,
    };
    const useSettingsStore = (select) => (select ? select(state) : state);
    useSettingsStore.getState = () => state;
    return { useSettingsStore };
  },
  '~/lib/appLock': () => {
    const state = { isLocked: false };
    const useAppLockStore = (select) => (select ? select(state) : state);
    useAppLockStore.getState = () => state;
    return { useAppLockStore };
  },
  '~/lib/splash': () => {
    const state = { active: false, revealed: true, fading: true };
    const useSplashActive = (select) => (select ? select(state) : state);
    useSplashActive.getState = () => state;
    return { useSplashActive };
  },
};

// Stands in for useBakedTexture: draws `element` into a texture too, but on the
// CPU; `settled` counts the ones still pending so the render can wait for them.
// A still is drawn once, so it bakes on mount only.
function useBakedTexture(element, width, height) {
  const [image, setImage] = React.useState(null);
  const args = React.useRef({ element, width, height });
  React.useEffect(() => {
    const token = {};
    settled.add(token);
    const { element: scene, ...bounds } = args.current;
    const surface = Skia.Surface.MakeOffscreen(bounds.width, bounds.height);
    headless
      .drawOffscreen(surface, scene)
      .then((snapshot) => {
        setImage(snapshot);
        settled.delete(token);
      })
      // Leaves the bake pending, so the render below fails.
      .catch((error) => console.error(error));
  }, []);
  return React.useMemo(() => sharedValue(image), [image]);
}

const load = Module._load;
const cache = {};
Module._load = function (id, parent, main) {
  if (id === 'react-native-skia') {
    return (cache[id] ??= {
      ...headless,
      vec: (x = 0, y) => Skia.Point(x, y ?? x),
      Skia,
      // Image assets resolve to their file path (see the .webp loader below).
      // A still that fails to decode would leave only the theme colour; fail.
      useImage: (file) =>
        React.useMemo(() => {
          if (file == null) return null;
          const image = Skia.Image.MakeFromEncoded(
            Skia.Data.fromBytes(fs.readFileSync(file)),
          );
          if (!image) throw Error(`could not decode ${file}`);
          return image;
        }, [file]),
      Canvas: ({ children }) => React.createElement(headless.Group, null, children),
    });
  }
  if (id === './useBakedTexture') return { useBakedTexture };
  if (stubs[id]) return (cache[id] ??= stubs[id]());
  return load.call(this, id, parent, main);
};
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  if (request.startsWith('~/')) request = path.join(src, request.slice(2));
  return resolve.call(this, request, ...rest);
};
// Metro turns an image require into an asset; here it is just the file path.
Module._extensions['.webp'] = (m, file) => {
  m.exports = file;
};
for (const ext of ['.ts', '.tsx'])
  Module._extensions[ext] = (m, file) =>
    m._compile(
      ts.transpileModule(fs.readFileSync(file, 'utf8'), {
        compilerOptions: {
          jsx: ts.JsxEmit.ReactJSX,
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2020,
          esModuleInterop: true,
        },
      }).outputText,
      file,
    );

const tick = () => new Promise((r) => setTimeout(r, 5));

// New Year's clock reads the wall clock; pin it so a re-run draws the same
// still (five to midnight) whatever the time.
const RealDate = Date;
global.Date = class extends RealDate {
  constructor(...args) {
    if (args.length) super(...args);
    else super(2026, 11, 31, 23, 55);
  }
  static now() {
    return new RealDate(2026, 11, 31, 23, 55).getTime();
  }
};

async function renderBackdrop(Art, size) {
  layoutSize = { width: size.width, height: size.height };
  density = size.scale;
  const { SkiaSGRoot } = require(
    root + '/node_modules/react-native-skia/lib/commonjs/sksg/Reconciler',
  );
  const sgRoot = new SkiaSGRoot(Skia);
  await sgRoot.render(
    React.createElement(
      headless.Group,
      { transform: [{ scale: size.scale }] },
      // The card's header bar sits right above its art.
      React.createElement(Art, { preview: true, underHeader: true }),
    ),
  );
  // Layout, then texture bakes, then their re-renders.
  for (let i = 0; i < 2000 && (i < 10 || settled.size > 0); i++) await tick();
  if (settled.size > 0) throw Error(`${settled.size} texture bakes never finished`);
  for (let i = 0; i < 10; i++) await tick();
  const surface = Skia.Surface.MakeOffscreen(
    size.width * size.scale,
    size.height * size.scale,
  );
  const canvas = surface.getCanvas();
  canvas.clear(Skia.Color('transparent'));
  sgRoot.drawOnCanvas(canvas);
  surface.flush();
  const image = surface.makeImageSnapshot();
  sgRoot.unmount();
  // A scene that drew nothing (a token or shader that failed to load) would
  // otherwise be saved as an empty picture.
  const pixels = await image.readPixels(0, 0, image.getImageInfo());
  if (!pixels?.some((value, i) => i % 4 === 3 && value > 0))
    throw Error('the backdrop drew nothing');
  return image;
}

(async () => {
  global.CanvasKit = await require(
    root + '/node_modules/canvaskit-wasm/bin/full/canvaskit.js',
  )({ locateFile: (f) => root + '/node_modules/canvaskit-wasm/bin/full/' + f });
  headless = require(root + '/node_modules/react-native-skia/lib/commonjs/headless');
  Skia = headless.getSkiaExports().Skia;
  // A shader that doesn't compile makes its backdrop draw a plain fallback,
  // which would pass for a still; fail instead.
  const makeEffect = Skia.RuntimeEffect.Make.bind(Skia.RuntimeEffect);
  Skia.RuntimeEffect.Make = (source) => {
    const effect = makeEffect(source);
    if (!effect) throw Error(`a shader did not compile:\n${source.slice(0, 200)}`);
    return effect;
  };

  const { THEME_DEFINITIONS, resolveThemeVariables } = require(
    src + '/lib/theme/theme-tokens.ts',
  );
  const { BACKDROPS } = require(src + '/components/backdrops/ThemeBackdrop.tsx');
  const out = process.argv[2] || path.join(src, '../assets/images/picker');
  const only = process.argv.slice(3);
  const unknown = only.filter((id) => !(id in BACKDROPS));
  if (unknown.length) throw Error(`unknown backdrop ${unknown.join(', ')}`);
  fs.mkdirSync(out, { recursive: true });

  for (const [id, Art] of Object.entries(BACKDROPS)) {
    if (only.length && !only.includes(id)) continue;
    // The picker shows each backdrop in the theme that uses it.
    const themes = THEME_DEFINITIONS.filter((t) => t.backdropId === id);
    if (themes.length !== 1) throw Error(`${themes.length} themes use backdrop ${id}`);
    const [theme] = themes;
    currentVars = resolveThemeVariables(theme);
    for (const [name, size] of Object.entries(SIZES)) {
      const image = await renderBackdrop(Art, size);
      const bytes = await image.encodeToBytes(headless.ImageFormat.WEBP, 90);
      if (!bytes) throw Error(`could not encode ${id} ${name}`);
      const file = path.join(out, `${id}-${name}.webp`);
      fs.writeFileSync(file, bytes);
      console.log(file, Math.round(bytes.length / 1024) + ' KB');
    }
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
