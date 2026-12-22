import { createContext, useContext, type ComponentProps } from 'react';
import { Platform } from 'react-native';
import { Skia, type Canvas } from 'react-native-skia';

/**
 * Set by `ThemeBackdrop surface`: on Android the scene draws into a
 * `SurfaceView` below the window instead of a `TextureView`. Every frame of an
 * animated `TextureView` redraws the whole window; a `SurfaceView` goes to the
 * compositor as its own layer (#359). Android only: iOS keeps its canvas.
 *
 * A `SurfaceView` ignores its parents' clipping and draws its content at full
 * strength; only the hole it cuts in the window follows the parents' alpha
 * (at alpha 0 there is no hole). It shows black until its first frame. A
 * sliding push dragged each screen's hole sideways, so the screens that draw a
 * surface over Home (MatchedSceneBackdrop) fade instead, with their scene at
 * Home's position and on Home's clock: during the fade both surfaces show the
 * same picture in the same place.
 */
export const BackdropSurfaceContext = createContext(false);

/**
 * How long a new surface stays hidden before it fades in. Until a surface has
 * its first frame its hole shows black, and Skia doesn't report that frame to
 * JS. The wait starts when ThemeBackdrop mounts, a layout pass before the
 * scene creates its canvas. A cold start on the RMX3392 took about 220 ms
 * (shader compiles included).
 * shortcut: a fixed wait, not a first-frame signal; patch one into Skia's
 * SkiaSurfaceView if slower phones show a dark ramp.
 */
export const SURFACE_REVEAL_DELAY_MS = 400;
/** How long that fade takes. */
export const SURFACE_REVEAL_FADE_MS = 300;

type AndroidCanvasOptions = ComponentProps<typeof Canvas>['android'];
const SURFACE_VIEW: AndroidCanvasOptions = { backingView: 'SurfaceView' };

let hasGpu = false;

/**
 * Whether this phone can show a scene on a surface; elsewhere the scene keeps
 * its TextureView.
 * - Android 12 (API 31): before it, a SurfaceView under a partly transparent
 *   parent cuts no hole, so the scene would blink out for every fade.
 * - A GPU Skia can draw with (Vulkan 1.1): without one a canvas stays blank,
 *   which is see-through on a TextureView but black on a surface. Google Play
 *   doesn't offer the app to those phones; other stores and sideloads can.
 * Asked last, as reading `Skia.gpu` starts the GPU if nothing did yet. Only a yes
 * is kept: Skia also says no while it replaces a lost GPU. A scene asks again when
 * it mounts or the theme changes.
 */
export function sceneSurfaceSupported(): boolean {
  if (Platform.OS !== 'android' || Number(Platform.Version) < 31) return false;
  hasGpu ||= Skia.gpu.isAvailable;
  return hasGpu;
}

/** The `android` prop for a backdrop's canvas. */
export function useBackdropCanvasAndroid(): AndroidCanvasOptions {
  const surface = useContext(BackdropSurfaceContext);
  return surface ? SURFACE_VIEW : undefined;
}
