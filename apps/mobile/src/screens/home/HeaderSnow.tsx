import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useAnimatedReaction, useDerivedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import {
  Canvas,
  createPicture,
  Picture,
  Skia,
  StrokeCap,
  type SkCanvas,
  type SkPaint,
  type SkPath,
} from 'react-native-skia';
import Svg, { Path } from 'react-native-svg';
import { useWhileFocused } from '~/components/backdrops/scene-kit';
import { useFrameClock } from '~/hooks/useFrameClock';
import { useAppLockStore } from '~/lib/appLock';
import {
  FLAKES,
  flakePose,
  LEDGE_ABOVE,
  LEDGE_HEIGHT,
  SETTLE_SECONDS,
  snowLedgePaths,
} from '~/lib/header-snow';
import { useTranslation } from '~/lib/i18n';
import { useSettingsStore } from '~/lib/settings';
import { useCanDrawSkia } from '~/lib/skiaGpu';
import { useSplashUncovered } from '~/lib/splash';
import { snowCue } from './header-winter';

/** Snow, as on a winter morning: white with a hint of sky in the shade. */
const SNOW = '#ffffff';
const SNOW_SHADE = '#b9d9ef';
const FLAKE_COLOR = '#f6fbff';

/**
 * The snow redraws at this rate. Each frame of it makes Android redraw the
 * Home window, so it is kept low and the snow only falls for a short while.
 */
const SNOW_FPS = 30;
/** Seconds after the snow starts that new flakes stop; it is gone by this plus SETTLE_SECONDS. */
const SNOW_STOP_AFTER = 4;

const decorative = {
  pointerEvents: 'none',
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
} as const;

function starPath(arm: number): SkPath {
  const builder = Skia.PathBuilder.Make();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    builder.moveTo(-Math.cos(a) * arm, -Math.sin(a) * arm);
    builder.lineTo(Math.cos(a) * arm, Math.sin(a) * arm);
  }
  const lines = builder.build();
  return (
    Skia.Path.Stroke(lines, { width: 0.9 + arm * 0.12, cap: StrokeCap.Round }) ?? lines
  );
}

function drawSnow(
  canvas: SkCanvas,
  paths: (SkPath | null)[],
  paint: SkPaint,
  t: number,
  width: number,
  height: number,
) {
  'worklet';
  for (let i = 0; i < FLAKES.length; i++) {
    const flake = FLAKES[i]!;
    const pose = flakePose(flake, t, width, height, SNOW_STOP_AFTER);
    if (pose.alpha <= 0.01) continue;
    paint.setAlphaf(pose.alpha);
    const path = paths[i];
    if (!path) {
      canvas.drawCircle(pose.x, pose.y, flake.size, paint);
      continue;
    }
    canvas.save();
    canvas.translate(pose.x, pose.y);
    canvas.rotate((pose.rotation * 180) / Math.PI, 0, 0);
    canvas.drawPath(path, paint);
    canvas.restore();
  }
}

type Size = { width: number; height: number };

/** The app-lock cover is up, or about to be (it can engage in this AppState change). */
const lockedNow = () =>
  useSettingsStore.getState().biometricUnlockEnabled &&
  useAppLockStore.getState().isLocked !== false;

/**
 * A short snowfall behind the header's controls, filling its parent. It starts
 * when Home first shows after launch and each time Home comes back, from
 * another screen or from the background (see `snowCue`), then settles and stops
 * drawing. One Skia picture is re-recorded on the UI thread from closed-form
 * positions whenever the clock ticks, so the JS thread stays idle; it pauses
 * while Home is out of focus or the app is not active.
 */
export function HeaderSnowfall() {
  return useCanDrawSkia() ? <Snowfall /> : null;
}

function Snowfall() {
  const [size, setSize] = useState<Size | null>(null);
  const [falling, setFalling] = useState(false);
  const uncovered = useSplashUncovered();
  const lockEnabled = useSettingsStore((s) => s.biometricUnlockEnabled);
  const isLocked = useAppLockStore((s) => s.isLocked);
  const locked = lockEnabled && isLocked !== false;
  const { reset, setRunning, time } = useFrameClock(SNOW_FPS);
  const paths = useMemo(
    () => FLAKES.map((flake) => (flake.kind === 'star' ? starPath(flake.size) : null)),
    [],
  );
  const paint = useMemo(() => {
    const p = Skia.Paint();
    p.setAntiAlias(true);
    p.setColor(Skia.Color(FLAKE_COLOR));
    return p;
  }, []);

  useWhileFocused(
    useCallback(
      (active: boolean) => {
        // Wait for the launch animation and any app-lock cover, so the snow is seen.
        if (!active || !uncovered || locked || lockedNow()) return;
        if (snowCue.take()) {
          reset();
          setFalling(true);
        } else if (!falling) {
          return;
        }
        // Otherwise a snowfall under way (just started, or held for the lock
        // cover) carries on where it was.
        setRunning(true);
        return () => setRunning(false);
      },
      [falling, locked, reset, setRunning, uncovered],
    ),
  );
  const settle = useCallback(() => setFalling(false), []);
  useAnimatedReaction(
    () => time.value > SNOW_STOP_AFTER + SETTLE_SECONDS,
    (done, wasDone) => {
      if (done && !wasDone) scheduleOnRN(settle);
    },
  );

  const picture = useDerivedValue(() =>
    createPicture(
      (canvas) =>
        size && drawSnow(canvas, paths, paint, time.value, size.width, size.height),
      size ?? { width: 0, height: 0 },
    ),
  );
  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize((prev) =>
      prev && prev.width === width && prev.height === height ? prev : { width, height },
    );
  }, []);

  return (
    <View {...decorative} style={StyleSheet.absoluteFill} onLayout={onLayout}>
      {size && size.width > 0 && size.height > 0 && falling && (
        <Canvas style={StyleSheet.absoluteFill}>
          <Picture picture={picture} />
        </Canvas>
      )}
    </View>
  );
}

/**
 * A cap of snow along the header's bottom edge, overhanging it a little.
 * Place it right after the header; it draws over the top of the content below
 * without taking space or touches.
 */
export function SnowLedge() {
  const { isRTL } = useTranslation();
  // To the screen's edges, like the header's colour and the scene below.
  const insets = useSafeAreaInsets();
  const [width, setWidth] = useState(0);
  const paths = useMemo(() => (width > 0 ? snowLedgePaths(width) : null), [width]);
  return (
    <View
      {...decorative}
      style={[styles.ledgeHost, { marginLeft: -insets.left, marginRight: -insets.right }]}
      onLayout={(event) => setWidth(Math.round(event.nativeEvent.layout.width))}>
      {paths && (
        // Mirrored in RTL, so the low snow stays under the avatar.
        <Svg
          width={width}
          height={LEDGE_HEIGHT}
          style={[styles.ledge, isRTL && styles.mirrored]}>
          {/* A soft shadow 1 dp down, so it still ends above the first date pill (8 dp). */}
          <Path d={paths.body} fill="#000000" fillOpacity={0.14} y={1} />
          <Path d={paths.body} fill={SNOW_SHADE} />
          <Path d={paths.crest} fill={SNOW} />
        </Svg>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ledgeHost: { height: 0, zIndex: 10 },
  ledge: { position: 'absolute', top: -LEDGE_ABOVE, left: 0 },
  mirrored: { transform: [{ scaleX: -1 }] },
});
