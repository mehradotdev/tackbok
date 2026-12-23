import { Skia, useGpu } from 'react-native-skia';

let hasGpu = false;

/**
 * Whether this phone has a GPU Skia can draw with. Android phones without Vulkan
 * 1.1 don't: every canvas stays blank there and the GPU calls throw (#380).
 *
 * Only a yes is kept, for the app's lifetime: Skia also says no for the moment it
 * takes to replace a lost GPU, and a phone that has one must not drop its artwork
 * for that. Reading `Skia.gpu` starts the GPU if nothing did yet, so don't ask
 * while the app starts.
 */
export function canDrawSkia(): boolean {
  hasGpu ||= Skia.gpu.isAvailable;
  return hasGpu;
}

/** `canDrawSkia` for components: asks again once Skia has replaced a lost GPU. */
export function useCanDrawSkia(): boolean {
  useGpu();
  return canDrawSkia();
}
