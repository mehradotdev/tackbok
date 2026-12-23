import { useCallback, useEffect, useMemo, useState } from 'react';
import { PixelRatio, StyleSheet } from 'react-native';
import {
  Canvas,
  Group,
  Image,
  Path,
  Rect,
  Shader,
  Skia,
  useImage,
  type SkImage,
} from 'react-native-skia';
import Animated, { FadeIn, makeMutable, useDerivedValue } from 'react-native-reanimated';
import { useCSSVariable } from 'uniwind';
import { useFrameClock } from '~/hooks/useFrameClock';
import {
  ERIKA_TEXT_CONTRAST,
  DENISE_TEXT_CONTRAST,
  BEA_PALETTE,
  GIUSEPPE_PALETTE,
  HIGA_TEXT_CONTRAST,
  KRISTEN_CONTRAST,
  KRISTEN_PALETTE,
  KITCHENWIZ_TEXT_CONTRAST,
} from '~/lib/theme/theme-tokens';
import {
  ERIKA_LANTERN,
  ERIKA_LIGHT,
  ERIKA_MIST,
  ERIKA_SCENE,
  erikaCeilTop,
  erikaLanternBox,
  erikaLanternMotion,
  erikaLightFrame,
} from './erika-shader';
import {
  DENISE_AIR,
  DENISE_GEOMETRY,
  DENISE_HEADER_FADE,
  DENISE_ROOM,
  DENISE_STEAM,
  DENISE_STILL,
  deniseHeadPose,
  deniseRegion,
  deniseScale,
  deniseStillRect,
} from './denise-shader';
import { BEA_MIST, BEA_SCENE } from './bea-shader';
import { GIUSEPPE_BOKEH, GIUSEPPE_CAIRN, GIUSEPPE_LAKE } from './giuseppe-shader';
import { HIGA_SCENE } from './higa-shader';
import {
  KITCHENWIZ_MONOGRAM,
  KITCHENWIZ_MONOGRAM_BOX,
  KITCHENWIZ_MONOGRAM_COLOR,
  KITCHENWIZ_MONOGRAM_OPACITY,
  KITCHENWIZ_SCENE,
  KITCHENWIZ_STEAM,
  kitchenwizMonogramRect,
  kitchenwizSteamBox,
} from './kitchenwiz-shader';
import {
  KRISTEN_LIFE,
  KRISTEN_MIST,
  KRISTEN_SCENE,
  kristenLifeBand,
} from './kristen-shader';
import {
  MeasuredHost,
  rgb,
  useForwardTime,
  useShaderTexture,
  useWhileShown,
  type Size,
} from './scene-kit';
import { useBackdropReducedMotion } from './backdrop-still';
import { easedSwing } from './loop-phase';
import { DRIFT_SCENE_FPS, SLOW_SCENE_FPS } from './backdrop-fps';
import {
  SURFACE_REVEAL_DELAY_MS,
  SURFACE_REVEAL_FADE_MS,
  useBackdropCanvasAndroid,
} from './backdrop-surface';

const deniseRoom = Skia.RuntimeEffect.Make(DENISE_ROOM);
const deniseStill = Skia.RuntimeEffect.Make(DENISE_STILL);
const deniseAir = Skia.RuntimeEffect.Make(DENISE_AIR);
const deniseSteam = Skia.RuntimeEffect.Make(DENISE_STEAM);
// Drawn from DENISE_FIGURE and DENISE_HEAD by scripts/art/render-denise-stills.cjs.
const DENISE_FIGURE_STILL = require('../../../assets/images/backdrops/denise-figure.webp');
const DENISE_HEAD_STILL = require('../../../assets/images/backdrops/denise-head.webp');
const beaScene = Skia.RuntimeEffect.Make(BEA_SCENE);
const beaMist = Skia.RuntimeEffect.Make(BEA_MIST);
const giuseppeLake = Skia.RuntimeEffect.Make(GIUSEPPE_LAKE);
const giuseppeCairn = Skia.RuntimeEffect.Make(GIUSEPPE_CAIRN);
const giuseppeBokeh = Skia.RuntimeEffect.Make(GIUSEPPE_BOKEH);
const kristenScene = Skia.RuntimeEffect.Make(KRISTEN_SCENE);
const kristenMist = Skia.RuntimeEffect.Make(KRISTEN_MIST);
const kristenLife = Skia.RuntimeEffect.Make(KRISTEN_LIFE);
const higaScene = Skia.RuntimeEffect.Make(HIGA_SCENE);
const kitchenwizScene = Skia.RuntimeEffect.Make(KITCHENWIZ_SCENE);
const kitchenwizSteam = Skia.RuntimeEffect.Make(KITCHENWIZ_STEAM);
// Native MakeFromSVGString throws on bad data (CanvasKit returns null), so the
// path is a checked constant: render-friends.cjs fails if it doesn't parse.
const kitchenwizMonogram = Skia.Path.MakeFromSVGString(KITCHENWIZ_MONOGRAM);
const erikaScene = Skia.RuntimeEffect.Make(ERIKA_SCENE);
const erikaMist = Skia.RuntimeEffect.Make(ERIKA_MIST);
const erikaLight = Skia.RuntimeEffect.Make(ERIKA_LIGHT);
const erikaLantern = Skia.RuntimeEffect.Make(ERIKA_LANTERN);

/** Seconds of drift before the motion eases back; slow enough to feel ambient. */
const CYCLE = 60;

/** Shared by every ambient scene on screen, so Home's and a pushed screen's
 *  show the same moment during a transition (see `useFrameClock`). */
const AMBIENT_TIME = makeMutable(0);

/** Seconds of ambient motion, easing back and forth; frozen for previews,
 *  Reduce Motion, unfocused or covered screens and the background. */
function useAmbientTime(preview: boolean) {
  const reducedMotion = useBackdropReducedMotion();
  // The swing is a function of a paused clock, so it resumes mid-swing.
  const { time, setRunning, reset } = useFrameClock(
    DRIFT_SCENE_FPS,
    undefined,
    AMBIENT_TIME,
  );
  useWhileShown(
    useCallback(
      (active: boolean) => {
        if (preview || reducedMotion) {
          setRunning(false);
          reset();
          return;
        }
        if (!active) return;
        setRunning(true);
        return () => setRunning(false);
      },
      [preview, reducedMotion, reset, setRunning],
    ),
  );
  return useDerivedValue(() => easedSwing(time.value, CYCLE) * CYCLE);
}

export function DeniseBackdrop({
  preview = false,
  underHeader = false,
}: {
  preview?: boolean;
  underHeader?: boolean;
}) {
  return (
    <MeasuredHost>
      {(size) => <DeniseStills {...size} preview={preview} underHeader={underHeader} />}
    </MeasuredHost>
  );
}

type DeniseProps = Size & { preview: boolean; underHeader: boolean };

/** The decoded stills, kept for the app's lifetime once loaded, so a pushed
 *  screen or the welcome dial shows Denise without decoding them again. */
let deniseStills: { figure: SkImage; head: SkImage } | null = null;

/**
 * Loads the figure and head stills: compiling their shaders froze the app for
 * about 2 s on an Android phone (#340). Only the theme colour shows until both
 * have loaded, so the scene bakes once, with her in it. If one fails to load,
 * the room still shows, without her.
 */
function DeniseStills(props: DeniseProps) {
  const android = useBackdropCanvasAndroid();
  const [cached] = useState(deniseStills);
  const [failed, setFailed] = useState(false);
  const onError = useCallback((error: Error) => {
    console.warn('Denise still failed to load', error);
    setFailed(true);
  }, []);
  const figure = useImage(cached ? null : DENISE_FIGURE_STILL, onError);
  const head = useImage(cached ? null : DENISE_HEAD_STILL, onError);
  const background = useCSSVariable('--color-background');
  useEffect(() => {
    if (figure && head) deniseStills = { figure, head };
  }, [figure, head]);
  const stills = cached ?? (figure && head ? { figure, head } : null);
  if (stills || failed) {
    const scene = (
      <DeniseScene {...props} figureStill={stills?.figure} headStill={stills?.head} />
    );
    // On a surface the scene's canvas is new once the stills decode, possibly
    // after ThemeBackdrop's reveal: hide it until it has drawn, like that does.
    // That holds on a pushed screen too (reveal={false}): its push fade is
    // over by the time the stills decode, so nothing else would hide it.
    return android && !cached ? (
      <Animated.View
        entering={FadeIn.delay(SURFACE_REVEAL_DELAY_MS).duration(SURFACE_REVEAL_FADE_MS)}
        pointerEvents="none"
        style={StyleSheet.absoluteFill}>
        {scene}
      </Animated.View>
    ) : (
      scene
    );
  }
  // On a surface, draw nothing while loading: the screen already shows the
  // theme colour, and a placeholder surface would be swapped for a new one.
  if (android) return null;
  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none" android={android}>
      <Rect
        x={0}
        y={0}
        width={props.width}
        height={props.height}
        color={typeof background === 'string' ? background : '#121b27'}
      />
    </Canvas>
  );
}

function DeniseScene({
  width,
  height,
  preview,
  underHeader,
  figureStill,
  headStill,
}: DeniseProps & { figureStill?: SkImage; headStill?: SkImage }) {
  const android = useBackdropCanvasAndroid();
  const [background, foreground, headerColor] = useCSSVariable([
    '--color-background',
    '--color-foreground',
    '--color-header',
  ]);
  // The head loop, rain and drips must resume where they paused.
  const time = useForwardTime(preview);
  const bg = typeof background === 'string' ? background : '#121b27';
  const ink = typeof foreground === 'string' ? foreground : '#dfe7f0';
  const scene = useMemo(
    () => ({
      size: [width, height],
      ink: rgb(ink),
      ceilRatio: DENISE_TEXT_CONTRAST,
    }),
    [width, height, ink],
  );
  const full = useMemo(() => ({ x: 0, y: 0, width, height }), [width, height]);
  const regions = useMemo(
    () => ({
      glass: deniseRegion(width, height, 'glass'),
      figure: deniseRegion(width, height, 'figure'),
      head: deniseRegion(width, height, 'head'),
      steam: deniseRegion(width, height, 'steam'),
    }),
    [width, height],
  );
  const header = typeof headerColor === 'string' ? headerColor : bg;
  const roomUniforms = useMemo(
    () => ({
      ...scene,
      header: rgb(header),
      headerFade: underHeader ? DENISE_HEADER_FADE : 0,
    }),
    [scene, header, underHeader],
  );
  const figureInput = useMemo(
    () =>
      figureStill && {
        image: figureStill,
        rect: deniseStillRect(width, height, 'figure'),
        extendDown: true,
      },
    [figureStill, width, height],
  );
  const headInput = useMemo(
    () => headStill && { image: headStill, rect: deniseStillRect(width, height, 'head') },
    [headStill, width, height],
  );
  const density = PixelRatio.get();
  const room = useShaderTexture(deniseRoom, roomUniforms, full, density);
  const figure = useShaderTexture(
    deniseStill,
    scene,
    regions.figure,
    density,
    figureInput,
  );
  const head = useShaderTexture(deniseStill, scene, regions.head, density, headInput);
  const s = deniseScale(width, height);
  const pivot = useMemo(
    () => ({
      x: width / 2 + DENISE_GEOMETRY.pivot.x * s,
      y: DENISE_GEOMETRY.pivot.y * s,
    }),
    [width, s],
  );
  const headTransform = useDerivedValue(() => {
    const pose = deniseHeadPose(time.value);
    return [
      { translateX: pose.dx * s },
      { translateY: pose.dy * s },
      { rotate: pose.angle },
    ];
  });
  const moving = useDerivedValue(() => ({ ...scene, time: time.value }));

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none" android={android}>
      {/* The theme colour shows until the textures are ready, or if a shader fails. */}
      <Rect x={0} y={0} width={width} height={height} color={bg} />
      <Image image={room} x={0} y={0} width={width} height={height} fit="fill" />
      {deniseAir && (
        <Rect {...regions.glass}>
          <Shader source={deniseAir} uniforms={moving} />
        </Rect>
      )}
      <Image image={figure} {...regions.figure} fit="fill" />
      <Group origin={pivot} transform={headTransform}>
        <Image image={head} {...regions.head} fit="fill" />
      </Group>
      {deniseSteam && (
        <Rect {...regions.steam}>
          <Shader source={deniseSteam} uniforms={moving} />
        </Rect>
      )}
    </Canvas>
  );
}

/**
 * Bea is always still, as Reduce Motion shows her: her fog drifted too subtly
 * to notice, and on Android every animated frame redraws the whole window.
 */
export function BeaBackdrop(_props: { preview?: boolean }) {
  return <MeasuredHost>{(size) => <BeaScene {...size} />}</MeasuredHost>;
}

function BeaScene({ width, height }: Size) {
  const android = useBackdropCanvasAndroid();
  const [background, foreground] = useCSSVariable([
    '--color-background',
    '--color-foreground',
  ]);
  const time = useAmbientTime(true);
  const sky = typeof background === 'string' ? background : BEA_PALETTE.fog;
  const ink = typeof foreground === 'string' ? foreground : BEA_PALETTE.near;
  const scene = useMemo(
    () => ({
      size: [width, height],
      sky: rgb(sky),
      ridge: rgb(BEA_PALETTE.ridge),
      near: rgb(BEA_PALETTE.near),
      fogCol: rgb(BEA_PALETTE.fog),
      sun: rgb(BEA_PALETTE.sun),
      ink: rgb(ink),
    }),
    [width, height, sky, ink],
  );
  const full = useMemo(() => ({ x: 0, y: 0, width, height }), [width, height]);
  const texture = useShaderTexture(beaScene, scene, full, PixelRatio.get());
  const mist = useDerivedValue(() => ({
    size: scene.size,
    time: time.value,
    fogCol: scene.fogCol,
  }));

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none" android={android}>
      {/* The theme colour shows until the texture is ready, or if the shader fails. */}
      <Rect x={0} y={0} width={width} height={height} color={sky} />
      <Image image={texture} x={0} y={0} width={width} height={height} fit="fill" />
      {beaMist && (
        <Rect x={0} y={height * 0.45} width={width} height={height * 0.55}>
          <Shader source={beaMist} uniforms={mist} />
        </Rect>
      )}
    </Canvas>
  );
}

export function GiuseppeBackdrop({ preview = false }: { preview?: boolean }) {
  return (
    <MeasuredHost>{(size) => <GiuseppeScene {...size} preview={preview} />}</MeasuredHost>
  );
}

function GiuseppeScene({ width, height, preview }: Size & { preview: boolean }) {
  const android = useBackdropCanvasAndroid();
  const background = useCSSVariable('--color-background');
  const time = useAmbientTime(preview);
  const deep = typeof background === 'string' ? background : '#10262a';
  const colors = useMemo(
    () => ({
      size: [width, height],
      deep: rgb(deep),
      haze: rgb(GIUSEPPE_PALETTE.haze),
      warm: rgb(GIUSEPPE_PALETTE.warm),
    }),
    [width, height, deep],
  );
  const stones = useMemo(
    () => ({
      ...colors,
      stoneA: rgb(GIUSEPPE_PALETTE.stoneA),
      stoneB: rgb(GIUSEPPE_PALETTE.stoneB),
    }),
    [colors],
  );
  const full = useMemo(() => ({ x: 0, y: 0, width, height }), [width, height]);
  // The cairn stands in the bottom-right corner (see stoneShape in the shader:
  // the boulder reaches 0.70 × width − 150 pt, the top stone about 225 pt up); bake only that.
  const corner = useMemo(() => {
    const scale = Math.min(width / 390, height / 700);
    const x = Math.max(0, Math.floor(width * 0.7 - 175 * scale));
    const y = Math.max(0, Math.floor(height - 260 * scale));
    return { x, y, width: width - x, height: height - y };
  }, [width, height]);
  // The lake is all soft focus, so one pixel per point is enough.
  const lake = useShaderTexture(giuseppeLake, colors, full, 1);
  const cairn = useShaderTexture(giuseppeCairn, stones, corner, PixelRatio.get());
  const bokeh = useDerivedValue(() => ({
    size: colors.size,
    time: time.value,
    haze: colors.haze,
    warm: colors.warm,
  }));

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none" android={android}>
      {/* The theme colour shows until the textures are ready, or if a shader fails. */}
      <Rect x={0} y={0} width={width} height={height} color={deep} />
      <Image image={lake} x={0} y={0} width={width} height={height} fit="fill" />
      {giuseppeBokeh && (
        <Rect
          x={0}
          y={height * 0.55}
          width={width}
          height={height * 0.45}
          blendMode="plus">
          <Shader source={giuseppeBokeh} uniforms={bokeh} />
        </Rect>
      )}
      <Image image={cairn} {...corner} fit="fill" />
    </Canvas>
  );
}

export function KristenBackdrop({ preview = false }: { preview?: boolean }) {
  return (
    <MeasuredHost>{(size) => <KristenScene {...size} preview={preview} />}</MeasuredHost>
  );
}

function KristenScene({ width, height, preview }: Size & { preview: boolean }) {
  const android = useBackdropCanvasAndroid();
  const [background, foreground] = useCSSVariable([
    '--color-background',
    '--color-foreground',
  ]);
  // The hiker's wave and the hawk's loop need time that only moves forward.
  const time = useForwardTime(preview);
  const sky = typeof background === 'string' ? background : KRISTEN_PALETTE.haze;
  const ink = typeof foreground === 'string' ? foreground : KRISTEN_PALETTE.pine;
  const scene = useMemo(
    () => ({
      size: [width, height],
      sky: rgb(sky),
      skyTop: rgb(KRISTEN_PALETTE.skyTop),
      granite: rgb(KRISTEN_PALETTE.granite),
      shade: rgb(KRISTEN_PALETTE.shade),
      streak: rgb(KRISTEN_PALETTE.streak),
      pine: rgb(KRISTEN_PALETTE.pine),
      haze: rgb(KRISTEN_PALETTE.haze),
      sun: rgb(KRISTEN_PALETTE.sun),
      ink: rgb(ink),
      bold: KRISTEN_CONTRAST.wall,
      forestBold: KRISTEN_CONTRAST.forest,
      floorRatio: KRISTEN_CONTRAST.floor,
    }),
    [width, height, sky, ink],
  );
  const full = useMemo(() => ({ x: 0, y: 0, width, height }), [width, height]);
  const band = useMemo(() => kristenLifeBand(width, height), [width, height]);
  const texture = useShaderTexture(kristenScene, scene, full, PixelRatio.get());
  const mist = useDerivedValue(() => ({
    size: scene.size,
    time: time.value,
    haze: scene.haze,
  }));
  const life = useDerivedValue(() => ({
    size: scene.size,
    time: time.value,
    ink: scene.ink,
    haze: scene.haze,
    floorRatio: scene.floorRatio,
  }));

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none" android={android}>
      {/* The theme colour shows until the texture is ready, or if the shader fails. */}
      <Rect x={0} y={0} width={width} height={height} color={sky} />
      <Image image={texture} x={0} y={0} width={width} height={height} fit="fill" />
      {kristenMist && (
        // The mist bands centre on 0.75 and 0.86 of the height (see KRISTEN_MIST).
        <Rect x={0} y={height * 0.62} width={width} height={height * 0.38}>
          <Shader source={kristenMist} uniforms={mist} />
        </Rect>
      )}
      {kristenLife && (
        <Rect {...band}>
          <Shader source={kristenLife} uniforms={life} />
        </Rect>
      )}
    </Canvas>
  );
}

export function HigaBackdrop({ preview = false }: { preview?: boolean }) {
  return (
    <MeasuredHost>{(size) => <HigaScene {...size} preview={preview} />}</MeasuredHost>
  );
}

const HALF = [{ scale: 0.5 }];
function HigaScene({ width, height, preview }: Size & { preview: boolean }) {
  const android = useBackdropCanvasAndroid();
  const [background, foreground] = useCSSVariable([
    '--color-background',
    '--color-foreground',
  ]);
  // The blobs drift on loops that must resume where they paused.
  const time = useForwardTime(preview, SLOW_SCENE_FPS);
  const bg = typeof background === 'string' ? background : '#170c27';
  const ink = typeof foreground === 'string' ? foreground : '#efe6fb';
  const colors = useMemo(
    () => ({
      size: [width, height],
      bg: rgb(bg),
      ink: rgb(ink),
      ceilRatio: HIGA_TEXT_CONTRAST,
    }),
    [width, height, bg, ink],
  );
  const uniforms = useDerivedValue(() => ({ ...colors, time: time.value }));

  const scene = (
    <>
      {/* The theme colour shows if the shader fails. Both reach past the canvas:
          half a size may end inside a pixel, which would show as a dark edge. */}
      <Rect x={0} y={0} width={width + 4} height={height + 4} color={bg} />
      {higaScene && (
        <Rect x={0} y={0} width={width + 4} height={height + 4}>
          <Shader source={higaScene} uniforms={uniforms} />
        </Rect>
      )}
    </>
  );

  // Everything here is out of focus, so on a SurfaceView it is drawn at half the
  // resolution and the compositor scales it up for free: a quarter of the pixels
  // to shade, and no visible difference. Elsewhere it keeps its full size.
  // Centred, as a narrower view starts at the right edge in right-to-left languages,
  // and a point larger, so rounding to whole pixels leaves no gap at the edges.
  return android ? (
    <Canvas
      key="surface"
      style={{
        alignSelf: 'center',
        width: Math.ceil(width / 2) + 1,
        height: Math.ceil(height / 2) + 1,
        transform: [{ scale: 2 }],
        transformOrigin: 'top center',
      }}
      pointerEvents="none"
      android={android}>
      <Group transform={HALF}>{scene}</Group>
    </Canvas>
  ) : (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      {scene}
    </Canvas>
  );
}

export function KitchenWizBackdrop({ preview = false }: { preview?: boolean }) {
  return (
    <MeasuredHost>
      {(size) => <KitchenWizScene {...size} preview={preview} />}
    </MeasuredHost>
  );
}

function KitchenWizScene({ width, height, preview }: Size & { preview: boolean }) {
  const android = useBackdropCanvasAndroid();
  const [background, foreground] = useCSSVariable([
    '--color-background',
    '--color-foreground',
  ]);
  // The steam rises with time that only moves forward.
  const time = useForwardTime(preview, SLOW_SCENE_FPS);
  const wall = typeof background === 'string' ? background : '#e6dacb';
  const ink = typeof foreground === 'string' ? foreground : '#1f1d1a';
  const scene = useMemo(
    () => ({
      size: [width, height],
      wall: rgb(wall),
      ink: rgb(ink),
      floorRatio: KITCHENWIZ_TEXT_CONTRAST,
    }),
    [width, height, wall, ink],
  );
  const full = useMemo(() => ({ x: 0, y: 0, width, height }), [width, height]);
  const steamBox = useMemo(() => kitchenwizSteamBox(width, height), [width, height]);
  // The monogram never moves, so it is baked onto its board with the scene.
  const monogram = useMemo(() => {
    if (!kitchenwizMonogram) return null;
    const r = kitchenwizMonogramRect(width, height);
    const k = r.height / KITCHENWIZ_MONOGRAM_BOX.height;
    return (
      <Path
        path={kitchenwizMonogram}
        color={KITCHENWIZ_MONOGRAM_COLOR}
        opacity={KITCHENWIZ_MONOGRAM_OPACITY}
        transform={[{ translateX: r.x }, { translateY: r.y }, { scale: k }]}
      />
    );
  }, [width, height]);
  const texture = useShaderTexture(
    kitchenwizScene,
    scene,
    full,
    PixelRatio.get(),
    undefined,
    monogram,
  );
  const steam = useDerivedValue(() => ({ size: scene.size, time: time.value }));
  // The steam rises from the baked pot, so it waits for it.
  const steamOpacity = useDerivedValue(() => (texture.value ? 1 : 0));

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none" android={android}>
      {/* The theme colour shows until the texture is ready, or if a shader fails. */}
      <Rect x={0} y={0} width={width} height={height} color={wall} />
      <Image image={texture} x={0} y={0} width={width} height={height} fit="fill" />
      {kitchenwizScene && kitchenwizSteam && (
        <Rect {...steamBox} opacity={steamOpacity}>
          <Shader source={kitchenwizSteam} uniforms={steam} />
        </Rect>
      )}
    </Canvas>
  );
}

export function ErikaBackdrop({ preview = false }: { preview?: boolean }) {
  return (
    <MeasuredHost>{(size) => <ErikaScene {...size} preview={preview} />}</MeasuredHost>
  );
}

function ErikaScene({ width, height, preview }: Size & { preview: boolean }) {
  const android = useBackdropCanvasAndroid();
  const [background, foreground] = useCSSVariable([
    '--color-background',
    '--color-foreground',
  ]);
  // The lantern's swing and the fireflies' loops must resume where they paused.
  const time = useForwardTime(preview, SLOW_SCENE_FPS);
  const bg = typeof background === 'string' ? background : '#16211a';
  const ink = typeof foreground === 'string' ? foreground : '#d7e3d2';
  const scene = useMemo(
    () => ({
      size: [width, height],
      bg: rgb(bg),
      ink: rgb(ink),
      ceilRatio: ERIKA_TEXT_CONTRAST,
    }),
    [width, height, bg, ink],
  );
  const full = useMemo(() => ({ x: 0, y: 0, width, height }), [width, height]);
  const lanternBox = useMemo(() => erikaLanternBox(width, height), [width, height]);
  const texture = useShaderTexture(erikaScene, scene, full, PixelRatio.get());
  const ceilTop = useMemo(() => erikaCeilTop(scene.ink, scene.ceilRatio), [scene]);
  const mist = useDerivedValue(() => ({ size: scene.size, time: time.value }));
  const light = useDerivedValue(() => ({
    size: scene.size,
    bg: scene.bg,
    ceilTop,
    ...erikaLightFrame(width, height, time.value),
  }));
  const lantern = useDerivedValue(() => ({
    size: scene.size,
    ink: scene.ink,
    ceilRatio: scene.ceilRatio,
    ...erikaLanternMotion(time.value),
  }));

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none" android={android}>
      {/* The theme colour shows until the texture is ready, or if a shader fails. */}
      <Rect x={0} y={0} width={width} height={height} color={bg} />
      <Image image={texture} x={0} y={0} width={width} height={height} fit="fill" />
      {erikaMist && (
        // The mist rises from 0.70 of the height (mistBand in erika-shader.ts).
        <Rect x={0} y={height * 0.7} width={width} height={height * 0.3}>
          <Shader source={erikaMist} uniforms={mist} />
        </Rect>
      )}
      {erikaLight && (
        <Rect x={0} y={0} width={width} height={height} blendMode="plus">
          <Shader source={erikaLight} uniforms={light} />
        </Rect>
      )}
      {erikaLantern && (
        <Rect {...lanternBox}>
          <Shader source={erikaLantern} uniforms={lantern} />
        </Rect>
      )}
    </Canvas>
  );
}
