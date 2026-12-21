import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  Group,
  ImageShader,
  Rect,
  Shader,
  Skia,
  useTexture,
  type SkImage,
  type SkRect,
  type SkRuntimeEffect,
} from 'react-native-skia';
import { makeMutable } from 'react-native-reanimated';
import { useFrameClock } from '~/hooks/useFrameClock';
import { backdropCoveredNow, useBackdropCovered } from './backdrop-covered';
import { BACKDROP_FPS } from './backdrop-fps';
import { WRAP_SECONDS } from './loop-phase';
import { useBackdropReducedMotion } from './backdrop-still';

// Shared plumbing for the shader-painted backdrops (friend and festive themes).

export const rgb = (color: string) => Array.from(Skia.Color(color)).slice(0, 3);

export type Size = { width: number; height: number };
export type Region = Size & { x: number; y: number };

/** Measured, accessibility-hidden full-bleed host; renders the scene once sized. */
export function MeasuredHost({ children }: { children: (size: Size) => ReactNode }) {
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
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
      {size.width > 0 && size.height > 0 && children(size)}
    </View>
  );
}

/** An image a shader reads as its child `shader`, stretched over `rect`
 *  (screen points). Beyond it the image is transparent; `extendDown` instead
 *  repeats its edge rows vertically (above as well as below, so its top row
 *  must be transparent). */
export type ShaderInput = { image: SkImage; rect: SkRect; extendDown?: boolean };

/**
 * Renders a detailed shader once into a texture at `density` pixels per point.
 * The shader always sees full-screen point coordinates; `region` limits the
 * texture to the part of the screen the art covers. `input`, if given, is the
 * shader's one child.
 */
export function useShaderTexture(
  effect: SkRuntimeEffect | null,
  uniforms: Record<string, number | number[]>,
  region: Region,
  density: number,
  input?: ShaderInput,
) {
  const { x, y, width, height } = region;
  // useTexture redraws whenever the size object changes identity, so keep it stable.
  const pixels = useMemo(
    () => ({
      width: Math.max(1, Math.round(width * density)),
      height: Math.max(1, Math.round(height * density)),
    }),
    [width, height, density],
  );
  const element = (
    <Group transform={[{ scale: density }, { translateX: -x }, { translateY: -y }]}>
      {/* A failed shader draws nothing (a bare Rect would paint black over the scene). */}
      {effect && (
        <Rect x={x} y={y} width={width} height={height}>
          <Shader source={effect} uniforms={uniforms}>
            {input && (
              <ImageShader
                image={input.image}
                fit="fill"
                rect={input.rect}
                tx="decal"
                ty={input.extendDown ? 'clamp' : 'decal'}
              />
            )}
          </Shader>
        </Rect>
      )}
    </Group>
  );
  return useTexture(element, pixels, [
    effect,
    JSON.stringify(uniforms),
    x,
    y,
    width,
    height,
    density,
    input?.image,
    JSON.stringify(input?.rect),
    input?.extendDown,
  ]);
}

/**
 * While the screen is focused, runs `onChange(active)` now and whenever the app
 * enters or leaves the foreground; the cleanup it returns runs before the next
 * call and when the screen loses focus.
 */
export function useWhileFocused(onChange: (active: boolean) => (() => void) | void) {
  useFocusEffect(
    useCallback(() => {
      let cleanup: (() => void) | void;
      const update = (state: string | null | undefined) => {
        cleanup?.();
        cleanup = onChange(state === 'active');
      };
      update(AppState.currentState);
      const subscription = AppState.addEventListener('change', update);
      return () => {
        subscription.remove();
        cleanup?.();
      };
    }, [onChange]),
  );
}

/**
 * Like `useWhileFocused`, but `active` is also false while a sheet, dialog,
 * modal or the app-lock cover hides the backdrop (see `useBackdropCovered`).
 */
export function useWhileShown(onChange: (active: boolean) => (() => void) | void) {
  const covered = useBackdropCovered();
  useWhileFocused(
    useCallback(
      (active: boolean) => onChange(active && !covered && !backdropCoveredNow()),
      [onChange, covered],
    ),
  );
}

/** Shared by every forward-time scene on screen, so Home's and a pushed
 *  screen's show the same moment during a transition (see `useFrameClock`). */
const FORWARD_TIME = makeMutable(0);

/**
 * Seconds of forward motion (falling snow, rising bubbles) while the scene is on
 * screen, ticking at `BACKDROP_FPS`; frozen for previews, Reduce Motion,
 * unfocused or covered screens and the background.
 */

export function useForwardTime(preview: boolean) {
  const reducedMotion = useBackdropReducedMotion();
  const { time, setRunning, reset } = useFrameClock(
    BACKDROP_FPS,
    WRAP_SECONDS,
    FORWARD_TIME,
  );
  useWhileShown(
    useCallback(
      (active: boolean) => {
        // Turning on Reduce Motion mid-scene shows the rest pose, as a still does.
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
  return time;
}
