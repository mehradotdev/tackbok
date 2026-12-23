import { Skia } from 'react-native-skia';
import { create } from 'zustand';

/** Whether Skia can draw on this phone; null until something has asked. */
const useSkiaGpu = create<{ canDraw: boolean | null }>(() => ({
  canDraw: null,
}));

/**
 * Whether this phone has a GPU Skia can draw with. Android phones without Vulkan
 * 1.1 don't: every canvas stays blank there and the GPU calls throw (#380).
 *
 * A yes is kept for the app's lifetime: Skia also says no for the moment it takes
 * to replace a lost GPU, and a phone that has one must not drop its artwork for
 * that. After a no it asks again once such a replacement is done.
 *
 * The first call waits for the GPU to start if nothing has started it yet, so
 * don't make it while the app launches. `SplashAnimation` and the root layout ask;
 * components use `useCanDrawSkia`.
 */
export function canDrawSkia(): boolean {
  const { canDraw } = useSkiaGpu.getState();
  if (canDraw) return true;
  const { isAvailable, lost } = Skia.gpu;
  if (canDraw === null && !isAvailable) void lost.then(canDrawSkia);
  if (canDraw !== isAvailable) useSkiaGpu.setState({ canDraw: isAvailable });
  return isAvailable;
}

/**
 * `canDrawSkia` for components, which never asks and so never holds up a render:
 * true until the answer is known, during the launch animation or just after launch
 * when there is none. Until then a phone without a GPU has blank canvases. They are
 * see-through, which looks the same as no canvas, except on a SurfaceView: that is
 * black, and the reveal delay hides it (see `backdrop-surface.ts`).
 */
export function useCanDrawSkia(): boolean {
  return useSkiaGpu((s) => s.canDraw !== false);
}
