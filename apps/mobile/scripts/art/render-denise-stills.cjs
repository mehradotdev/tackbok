// Draw Denise's figure and head (DENISE_FIGURE, DENISE_HEAD) into the WebP
// stills the app finishes with DENISE_STILL. Compiling those two shaders took
// about 2 s on an Android phone's GPU at every launch (#340), so the app never
// runs them. Re-run after changing either shader or DENISE_GEOMETRY:
//   node scripts/art/render-denise-stills.cjs [outDir]
// Each still covers its box (deniseStillBox) at DENISE_STILLS.scale pixels per
// design unit, drawn for a 390-point-wide screen where one point is one unit.
const fs = require('fs'),
  path = require('path'),
  Module = require('module');
const root = path.resolve(__dirname, '../../../..');
const ts = require(root + '/node_modules/typescript');
const React = require(root + '/node_modules/react');
let headless, Skia;
const load = Module._load;
Module._load = function (id, parent, main) {
  if (id === 'react-native-skia') return { ...headless, Skia };
  return load.call(this, id, parent, main);
};
for (const ext of ['.ts', '.tsx'])
  Module._extensions[ext] = (m, file) =>
    m._compile(
      ts.transpileModule(fs.readFileSync(file, 'utf8'), {
        compilerOptions: {
          jsx: ts.JsxEmit.ReactJSX,
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2020,
        },
      }).outputText,
      file,
    );

(async () => {
  global.CanvasKit = await require(
    root + '/node_modules/canvaskit-wasm/bin/full/canvaskit.js',
  )({ locateFile: (f) => root + '/node_modules/canvaskit-wasm/bin/full/' + f });
  headless = require(root + '/node_modules/react-native-skia/lib/commonjs/headless');
  Skia = headless.getSkiaExports().Skia;
  const shaders = require(
    root + '/apps/mobile/src/components/backdrops/denise-shader.ts',
  );
  const { DENISE_STILLS, deniseStillBox } = shaders;
  const out = process.argv[2] || path.join(root, 'apps/mobile/assets/images/backdrops');
  fs.mkdirSync(out, { recursive: true });
  const e = React.createElement;
  // ink and ceilRatio only feed finish(), which the stills leave to the app.
  const uniforms = {
    size: [390, DENISE_STILLS.figureBottom],
    ink: [1, 1, 1],
    ceilRatio: 1,
  };

  for (const [name, source] of [
    ['figure', shaders.DENISE_FIGURE],
    ['head', shaders.DENISE_HEAD],
  ]) {
    const effect = Skia.RuntimeEffect.Make(source);
    if (!effect) throw Error(`DENISE_${name.toUpperCase()} failed to compile`);
    const [x0, y0, x1, y1] = deniseStillBox(name);
    const k = DENISE_STILLS.scale;
    const width = Math.round((x1 - x0) * k);
    const height = Math.round((y1 - y0) * k);
    // Screen x is design x + 195 on a 390-point screen.
    const left = 195 + x0;
    const surface = headless.makeOffscreenSurface(width, height);
    const image = await headless.drawOffscreen(
      surface,
      e(
        headless.Group,
        { transform: [{ scale: k }, { translateX: -left }, { translateY: -y0 }] },
        e(
          headless.Rect,
          { x: left, y: y0, width: x1 - x0, height: y1 - y0 },
          e(headless.Shader, { source: effect, uniforms }),
        ),
      ),
    );
    const bytes = await image.encodeToBytes(headless.ImageFormat.WEBP, 100);
    if (!bytes) throw Error(`could not encode the ${name} still`);
    const file = path.join(out, `denise-${name}.webp`);
    fs.writeFileSync(file, bytes);
    console.log(file, `${width}×${height}`, Math.round(bytes.length / 1024) + ' KB');
    image.dispose();
    surface.dispose();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
