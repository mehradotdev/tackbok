import { useMemo, useState, type ComponentProps } from 'react';
import { PixelRatio, StyleSheet, View } from 'react-native';
import {
  Canvas,
  Circle,
  Group,
  Image,
  LinearGradient,
  Path,
  Rect,
  Shader,
  Skia,
  vec,
} from 'react-native-skia';
import { useAnimatedReaction, useDerivedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useCSSVariable } from 'uniwind';
import { CAMINO_SKY_SHADER } from './camino-sky-shader';
import { CaminoLandscape } from './CaminoLandscape';
import { delayedCycle, easeInOutSine, pingPong } from './loop-phase';
import { useForwardTime } from './scene-kit';
import { useBakedTexture } from './useBakedTexture';
import { BACKDROP_FPS, DRIFT_SCENE_FPS } from './backdrop-fps';
import { useBackdropReducedMotion } from './backdrop-still';
import { useBackdropCanvasAndroid } from './backdrop-surface';

const skyEffect = Skia.RuntimeEffect.Make(CAMINO_SKY_SHADER);
function rgb(color: string) {
  const value = Skia.Color(color);
  return [value[0], value[1], value[2]];
}

function CaminoBackdrop({
  mode,
  preview = false,
}: {
  mode: 'day' | 'night';
  preview?: boolean;
}) {
  const android = useBackdropCanvasAndroid();
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const reducedMotion = useBackdropReducedMotion();
  const [background, accent, primary, foreground] = useCSSVariable([
    '--color-background',
    '--color-accent',
    '--color-primary',
    '--color-foreground',
  ]) as [string, string, string, string];
  const night = mode === 'night';
  const colors = useMemo(
    () => ({
      sky: rgb(background),
      cloud: rgb(accent),
      light: rgb(night ? foreground : primary),
    }),
    [background, accent, primary, foreground, night],
  );
  // Clouds drift over 48 s each way and the light shimmers over 7 s; the bird
  // flock first crosses after 8 s, then every 10 s. All still at time 0.
  // shortcut: the clock wraps after 6 h on screen. The 14 s shimmer doesn't divide
  // that, so it jumps once, and the birds' 8 s start delay runs again, so a flock
  // mid-crossing vanishes for 8 s; line both up with the wrap if that ever shows.
  // The birds cross fast enough to need the full rate; the night has none.
  const time = useForwardTime(preview, night ? DRIFT_SCENE_FPS : BACKDROP_FPS);
  const drift = useDerivedValue(() => easeInOutSine(pingPong(time.value, 48)));
  const sway = useDerivedValue(() => easeInOutSine(pingPong(time.value, 7)));
  // Night shows no birds, so keep the flock parked off-canvas.
  const flight = useDerivedValue(() => (night ? -1 : delayedCycle(time.value, 8, 10)));

  const uniforms = useDerivedValue(() => ({
    size: [Math.max(1, width), Math.max(1, height)],
    drift: drift.value,
    night: night ? 1 : 0,
    crescent: 0,
    shimmer: sway.value,
    ...colors,
  }));
  const shortSide = Math.min(width, height);
  const birdTransform = useDerivedValue(() => {
    // Six-second crossing in each ten-second cycle; reset off-canvas.
    const progress = flight.value / 0.6;
    return [
      { translateX: -shortSide * 0.14 + progress * (width + shortSide * 0.28) },
      { translateY: height * 0.32 - Math.sin(progress * Math.PI) * height * 0.045 },
      { scaleX: shortSide * 0.0015 },
      { scaleY: shortSide * 0.0015 * (0.5 + Math.sin(flight.value * 125) * 0.5) },
    ];
  });
  const birdOpacity = useDerivedValue(() =>
    flight.value >= 0 && flight.value < 0.6 ? 0.62 : 0,
  );

  const landscapeProps = { width, height, night, background, foreground, primary };

  return (
    <View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
      onLayout={({ nativeEvent: { layout } }) =>
        setSize((previous) =>
          previous.width === layout.width && previous.height === layout.height
            ? previous
            : { width: layout.width, height: layout.height },
        )
      }>
      {width > 0 && height > 0 && (
        <Canvas style={StyleSheet.absoluteFill} pointerEvents="none" android={android}>
          <Rect x={0} y={0} width={width} height={height}>
            {skyEffect ? (
              <Shader source={skyEffect} uniforms={uniforms} />
            ) : (
              <LinearGradient
                start={vec(0, 0)}
                end={vec(width, height)}
                colors={[background, accent]}
              />
            )}
          </Rect>
          {!skyEffect && (
            <Circle
              cx={width - shortSide * 0.185}
              cy={Math.max(shortSide * 0.158, height * 0.17)}
              r={shortSide * 0.088}
              color={night ? foreground : primary}
            />
          )}
          {!night && !preview && !reducedMotion && (
            <Group transform={birdTransform} opacity={birdOpacity}>
              <Path
                path="M -15 -5 Q -7 -11 0 0 Q 7 -11 15 -5 M -49 9 Q -43 4 -37 13 Q -31 4 -25 9 M -76 -14 Q -71 -19 -65 -11 Q -59 -19 -54 -14"
                color={foreground}
                style="stroke"
                strokeWidth={1.8}
                strokeCap="round"
              />
            </Group>
          )}
          {preview || reducedMotion ? (
            // A still canvas draws once, so baking would only add work.
            <CaminoLandscape {...landscapeProps} />
          ) : (
            // A new size remounts only this layer: it is drawn live until its new
            // texture is ready, instead of the old one stretched.
            <BakedLandscape key={`${width}x${height}`} {...landscapeProps} />
          )}
        </Canvas>
      )}
    </View>
  );
}

type LandscapeProps = ComponentProps<typeof CaminoLandscape>;

// The landscape (dozens of paths, 70 dots and the readability wash over the
// whole scene) never moves, so it is drawn once into a texture and the canvas
// only redraws the sky and birds under it (#359). Drawing the wash into the
// texture and the texture over the sky gives the same pixels: source-over is
// associative. Until the texture is ready (or if baking fails) the landscape
// is drawn live, as before, so the scene is never shown without it.
function BakedLandscape(props: LandscapeProps) {
  const { width, height, night, background, foreground, primary } = props;
  const density = PixelRatio.get();
  const element = useMemo(
    () => (
      <Group transform={[{ scale: density }]}>
        <CaminoLandscape
          width={width}
          height={height}
          night={night}
          background={background}
          foreground={foreground}
          primary={primary}
        />
      </Group>
    ),
    [width, height, density, night, background, foreground, primary],
  );
  const texture = useBakedTexture(
    element,
    Math.max(1, Math.round(width * density)),
    Math.max(1, Math.round(height * density)),
  );
  const [baked, setBaked] = useState(false);
  useAnimatedReaction(
    () => texture.value !== null,
    (ready, previous) => {
      if (ready !== (previous ?? false)) scheduleOnRN(setBaked, ready);
    },
  );
  return baked ? (
    <Image image={texture} x={0} y={0} width={width} height={height} fit="fill" />
  ) : (
    <CaminoLandscape {...props} />
  );
}

export function CaminoDayBackdrop({ preview }: { preview?: boolean }) {
  return <CaminoBackdrop mode="day" preview={preview} />;
}
export function CaminoNightBackdrop({ preview }: { preview?: boolean }) {
  return <CaminoBackdrop mode="night" preview={preview} />;
}
