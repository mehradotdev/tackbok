import { useEffect } from 'react';
import { Skia } from 'react-native-skia';
import { create } from 'zustand';
import { useSplashActive } from '~/lib/splash';

/** Whether Skia can draw on this phone; null until something has asked. */
const useSkiaGpu = create<{ canDraw: boolean | null }>(() => ({ canDraw: null }));

/**
 * Whether this phone has a GPU Skia can draw with. Android phones without Vulkan
 * 1.1 don't: every canvas stays blank there and the GPU calls throw (#380).
 *
 * A yes is kept for the app's lifetime: Skia also says no for the moment it takes
 * to replace a lost GPU, and a phone that has one must not drop its artwork for
 * that. After a no it asks again once such a replacement is done.
 *
 * The first call waits for the GPU to start if nothing has started it yet, so
 * don't make it while the app launches; components use `useCanDrawSkia`.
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
 * `canDrawSkia` for components, without ever holding up a render: true until it is
 * known, which happens during the launch animation, or once the app is idle when
 * there is none. Until then a phone without a GPU has blank, see-through canvases,
 * which look the same as no canvas.
 */
export function useCanDrawSkia(): boolean {
  const canDraw = useSkiaGpu((s) => s.canDraw);
  const launching = useSplashActive((s) => s.active);
  const ask = canDraw === null && !launching;
  useEffect(() => {
    if (!ask) return;
    const idle = requestIdleCallback(() => canDrawSkia());
    return () => cancelIdleCallback(idle);
  }, [ask]);
  return canDraw ?? true;
}
