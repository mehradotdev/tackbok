import { useEffect, useRef, type ReactElement } from 'react';
import {
  drawAsPicture,
  Skia,
  useGpu,
  type SkImage,
  type SkPicture,
} from 'react-native-skia';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnUI } from 'react-native-worklets';

/** After an unmount: time for the canvas to stop reading the texture. */
export const FREE_DELAY_MS = 1000;

type Texture = SharedValue<SkImage | null>;

function bake(texture: Texture, picture: SkPicture, width: number, height: number) {
  'worklet';
  let surface: ReturnType<typeof Skia.Surface.MakeOffscreen> = null;
  try {
    surface = Skia.Surface.MakeOffscreen(width, height);
    if (!surface) return;
    surface.getCanvas().drawPicture(picture);
    surface.flush();
    const previous = texture.value;
    texture.value = surface.makeImageSnapshot();
    // The canvas reads the new image before it draws again, and a frame still
    // drawing the old one holds its own reference.
    previous?.dispose();
  } catch (error) {
    // The GPU was lost, or is out of memory: the scene keeps what it shows. An
    // error that escaped here would take the whole app down.
    console.warn('Could not bake a backdrop texture', error);
  } finally {
    surface?.dispose();
  }
}

function free(texture: Texture) {
  'worklet';
  const image = texture.value;
  texture.value = null;
  image?.dispose();
}

/**
 * Draws `element` once into a GPU texture of `width` × `height` pixels, and
 * again when the element or the size changes. Memoize the element: a new one is a
 * new texture. The shared value is null until then, and stays null on a phone
 * Skia can't render on (Android without Vulkan 1.1), so a scene must do without it.
 *
 * Use it instead of react-native-skia's `useTexture`, which leaves the offscreen
 * surface and the texture to the UI runtime's garbage collector. That rarely
 * runs, so each screen pushed over a baked scene kept about 15 MB (#359). Here
 * the surface is freed once drawn, and the texture when it is replaced or shortly
 * after the scene unmounts.
 */
export function useBakedTexture(
  element: ReactElement,
  width: number,
  height: number,
): Texture {
  const texture = useSharedValue<SkImage | null>(null);
  // Changes once a lost GPU device has been replaced: the texture went with it.
  const gpu = useGpu();
  useEffect(() => {
    // Without a GPU, MakeOffscreen throws.
    if (!gpu.isAvailable) return;
    let cancelled = false;
    drawAsPicture(element, { x: 0, y: 0, width, height })
      .then((picture) => {
        if (!cancelled) scheduleOnUI(bake, texture, picture, width, height);
      })
      .catch((error) => console.warn('Could not record a backdrop texture', error));
    return () => {
      cancelled = true;
    };
  }, [element, width, height, gpu, texture]);

  const freeing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    // Effects can run again on the same instance (Strict Mode, a hidden
    // Activity): the texture is in use after all.
    clearTimeout(freeing.current);
    return () => {
      freeing.current = setTimeout(() => scheduleOnUI(free, texture), FREE_DELAY_MS);
    };
  }, [texture]);
  return texture;
}
