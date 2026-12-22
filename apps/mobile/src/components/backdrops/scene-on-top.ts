import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

/** The scene on the focused screen; null while that screen has none. */
let sceneOnTop: object | null = null;

/**
 * Marks this scene as the one on the focused screen, until the screen blurs or
 * the scene unmounts. A screen being pushed reads it while it first renders,
 * before the screen under it blurs.
 */
export function useSceneOnTop(enabled: boolean) {
  const [scene] = useState(() => ({}));
  useFocusEffect(
    useCallback(() => {
      if (!enabled) return;
      sceneOnTop = scene;
      return () => {
        // On a push the new screen's scene is marked before this one blurs.
        if (sceneOnTop === scene) sceneOnTop = null;
      };
    }, [enabled, scene]),
  );
}

export const isSceneOnTop = () => sceneOnTop !== null;
