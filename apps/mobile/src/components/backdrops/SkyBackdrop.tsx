import { useCallback, useMemo, useState } from 'react';
import { AppState, Keyboard, StyleSheet, View } from 'react-native';
import {
  BlurMask,
  Canvas,
  Circle,
  Group,
  LinearGradient,
  Path,
  Rect,
  Shader,
  Skia,
  vec,
} from 'react-native-skia';
import { useFocusEffect } from 'expo-router';
import {
  makeMutable,
  useDerivedValue,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { useCSSVariable } from 'uniwind';
import { useFrameClock } from '~/hooks/useFrameClock';
import { backdropCoveredNow, useBackdropCovered } from './backdrop-covered';
import { MEADOW_PALETTES } from '~/lib/theme/theme-tokens';
import { MEADOW_SKY_SHADER } from './meadow-sky-shader';
import {
  bladeBend,
  meadowBlades,
  meadowPath,
  DRAGONFLY_BODY,
  DRAGONFLY_WINGS,
  MOTH_BODY,
  MOTH_WINGS,
  type MeadowBlade,
} from './meadow-art';
import { useBackdropReducedMotion } from './backdrop-still';
import { BACKDROP_FPS } from './backdrop-fps';
import { useBackdropCanvasAndroid } from './backdrop-surface';

/** Shared by every meadow on screen, so Home's and a pushed screen's show the
 *  same moment during a transition (see `useFrameClock`). */
const MEADOW_TIME = makeMutable(0);

const skyEffect = Skia.RuntimeEffect.Make(MEADOW_SKY_SHADER);
export type SkyMode = 'day' | 'night';
const rgb = (color: string) => Array.from(Skia.Color(color)).slice(0, 3);

/**
 * One depth layer of grass. No blur on the far layers: a blur pass every
 * frame cost about a sixth of a core on Android and barely showed under the
 * journal (#359). `opacity` multiplies the paint's alpha, which is all a
 * Group's opacity does in react-native-skia, so it looks the same.
 */
function GrassLayer({
  blades,
  time,
  color,
  opacity,
}: {
  blades: MeadowBlade[];
  time: SharedValue<number>;
  color: string;
  opacity?: number;
}) {
  const path = useDerivedValue(() => meadowPath(blades, time.value));
  return <Path path={path} color={color} opacity={opacity} />;
}

/** A single measured canvas serves phone/tablet screens and the picker stills' renders. */
export function SkyBackdrop({
  mode,
  preview = false,
}: {
  mode: SkyMode;
  preview?: boolean;
}) {
  const android = useBackdropCanvasAndroid();
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const reducedMotion = useBackdropReducedMotion();
  // Sheets, dialogs and the lock cover pause the meadow like leaving the screen.
  const covered = useBackdropCovered();
  const background = useCSSVariable('--color-background') as string;
  const night = mode === 'night';
  const palette = MEADOW_PALETTES[mode];
  const colors = useMemo(
    () => ({
      sky: rgb(background),
      cloud: rgb(palette.cloud),
      light: rgb(palette.light),
    }),
    [background, palette],
  );
  const layers = useMemo(
    () =>
      [0, 1, 2].map((layer) =>
        meadowBlades(Math.max(1, width), Math.max(1, height), layer),
      ),
    [width, height],
  );
  const highlightBlades = useMemo(
    () => layers[2].filter((_, i) => i % 4 === 0),
    [layers],
  );
  // Meadow time is unbounded: visits compare it with their start time.
  const { time, setRunning, reset } = useFrameClock(BACKDROP_FPS, undefined, MEADOW_TIME);
  const visitorStart = useSharedValue(-100);
  const duration = useSharedValue(10);
  const direction = useSharedValue(1);
  const targets = useSharedValue([3, 6, 9]);
  const visible = useSharedValue(false);

  useFocusEffect(
    useCallback(() => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      let keyboardOpen = Keyboard.isVisible();
      const shown = (state: string | null | undefined) =>
        state === 'active' && !covered && !backdropCoveredNow();
      let active = shown(AppState.currentState);
      let disposed = false;
      const clearVisit = () => {
        clearTimeout(timer);
        visible.value = false;
      };
      const schedule = () => {
        clearVisit();
        if (disposed || !active || keyboardOpen || preview || reducedMotion) return;
        timer = setTimeout(
          () => {
            direction.value = Math.random() < 0.5 ? 1 : -1;
            duration.value = 8 + Math.random() * 4;
            // Pick two or three actual foreground stems, ordered across the meadow.
            const count = Math.random() < 0.5 ? 2 : 3;
            const n = layers[2].length;
            const selected = Array.from({ length: count }, (_, i) =>
              Math.min(
                n - 4,
                Math.max(
                  3,
                  Math.floor((0.16 + ((i + Math.random() * 0.5) / count) * 0.7) * n),
                ),
              ),
            );
            targets.value = direction.value > 0 ? selected : selected.reverse();
            visitorStart.value = time.value;
            visible.value = true;
            timer = setTimeout(schedule, duration.value * 1000);
          },
          10000 + Math.random() * 10000,
        );
      };
      const start = () => {
        // Reduce Motion turned on mid-scene shows the rest pose, as previews do.
        if (preview || reducedMotion) {
          setRunning(false);
          reset();
        } else setRunning(active);
        schedule();
      };
      start();
      const app = AppState.addEventListener('change', (state) => {
        active = shown(state);
        start();
      });
      const show = Keyboard.addListener('keyboardDidShow', () => {
        keyboardOpen = true;
        clearVisit();
      });
      const hide = Keyboard.addListener('keyboardDidHide', () => {
        keyboardOpen = false;
        schedule();
      });
      return () => {
        disposed = true;
        clearVisit();
        setRunning(false);
        app.remove();
        show.remove();
        hide.remove();
      };
    }, [
      preview,
      reducedMotion,
      covered,
      layers,
      reset,
      setRunning,
      time,
      visible,
      visitorStart,
      duration,
      direction,
      targets,
    ]),
  );

  const uniforms = useDerivedValue(() => ({
    size: [Math.max(1, width), Math.max(1, height)],
    time: time.value,
    night: night ? 1 : 0,
    crescent: 0,
    ...colors,
  }));
  const unit = Math.min(width, height, 620);
  const creatureScale = Math.max(0.25, unit / 520);
  const visitorTransform = useDerivedValue(() => {
    const progress = Math.max(
      0,
      Math.min(1, (time.value - visitorStart.value) / duration.value),
    );
    const points = targets.value.map((index) => {
      const blade = layers[2][Math.min(index, layers[2].length - 1)];
      return {
        x: blade.x + bladeBend(blade, time.value),
        y: blade.base - blade.height - unit * 0.035,
      };
    });
    const start = { x: direction.value > 0 ? -40 : width + 40, y: height * 0.78 };
    const end = { x: direction.value > 0 ? width + 40 : -40, y: height * 0.8 };
    const route = [start, ...points, end];
    const step = progress * (route.length - 1);
    const index = Math.min(route.length - 2, Math.floor(step));
    // Arrive early in each segment, then hover before moving to the next tip.
    const fraction = Math.min(1, (step - index) / 0.62);
    const smooth = fraction * fraction * (3 - 2 * fraction);
    const from = route[index],
      to = route[index + 1];
    return [
      {
        translateX:
          from.x + (to.x - from.x) * smooth + Math.sin(time.value * 4) * unit * 0.003,
      },
      {
        translateY:
          from.y + (to.y - from.y) * smooth + Math.sin(time.value * 5.3) * unit * 0.004,
      },
      { scale: creatureScale },
      { rotate: direction.value * 0.18 },
    ];
  });
  const wingTransform = useDerivedValue(() => [
    { scaleX: 0.3 + Math.abs(Math.sin(time.value * (night ? 44 : 66))) * 0.7 },
  ]);
  const visitorOpacity = useDerivedValue(() => {
    const t = (time.value - visitorStart.value) / duration.value;
    return visible.value && t >= 0 && t < 1 ? Math.min(1, t * 15, (1 - t) * 15) * 0.7 : 0;
  });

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
                end={vec(0, height)}
                colors={[background, palette.cloud]}
              />
            )}
          </Rect>
          {!skyEffect && (
            <Circle
              cx={width - unit * 0.185}
              cy={Math.max(unit * 0.158, height * 0.17)}
              r={unit * 0.088}
              color={palette.light}
            />
          )}
          <Rect x={0} y={height * 0.72} width={width} height={height * 0.28}>
            <LinearGradient
              start={vec(0, height * 0.72)}
              end={vec(0, height)}
              colors={['transparent', palette.distant]}
            />
          </Rect>
          <GrassLayer blades={layers[0]} time={time} color={palette.distant} />
          <GrassLayer blades={layers[1]} time={time} color={palette.middle} />
          <GrassLayer blades={layers[2]} time={time} color={palette.grass} />
          <GrassLayer
            blades={highlightBlades}
            time={time}
            color={palette.highlight}
            opacity={0.22}
          />
          <Rect
            x={0}
            y={0}
            width={width}
            height={height}
            color={palette.wash}
            opacity={palette.washOpacity}
          />
          {!preview && !reducedMotion && (
            <Group transform={visitorTransform} opacity={visitorOpacity}>
              <Group transform={wingTransform}>
                <Path path={night ? MOTH_WINGS : DRAGONFLY_WINGS} color={palette.visitor}>
                  <BlurMask blur={0.9} style="normal" />
                </Path>
              </Group>
              <Path path={night ? MOTH_BODY : DRAGONFLY_BODY} color={palette.visitor}>
                <BlurMask blur={0.65} style="normal" />
              </Path>
            </Group>
          )}
        </Canvas>
      )}
    </View>
  );
}
export function HelenaBackdrop({ preview }: { preview?: boolean }) {
  return <SkyBackdrop mode="day" preview={preview} />;
}
export function PoonamBackdrop({ preview }: { preview?: boolean }) {
  return <SkyBackdrop mode="night" preview={preview} />;
}
