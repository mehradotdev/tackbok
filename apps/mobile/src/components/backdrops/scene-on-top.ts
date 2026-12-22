import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

/** The scene on a surface on the focused screen; null while it has none. */
let sceneOnTop: object | null = null;

/**
 * Marks this scene as the one on the focused screen, until the screen blurs or
 * the scene unmounts. A screen being pushed reads it while it first renders,
 * before the screen under it blurs. `revealMs` is how long after mounting the
 * scene takes to show; until then there is nothing to see through a new surface.
 */
export function useSceneOnTop(enabled: boolean, revealMs: number) {
  const [scene] = useState(() => ({ shownAt: Date.now() + revealMs }));
  useFocusEffect(
    useCallback(() => {
      if (!enabled) return;
      const mark = () => {
        sceneOnTop = scene;
      };
      const wait = scene.shownAt - Date.now();
      const timer = wait > 0 ? setTimeout(mark, wait) : undefined;
      if (timer === undefined) mark();
      return () => {
        clearTimeout(timer);
        // The other screen's scene may already be marked.
        if (sceneOnTop === scene) sceneOnTop = null;
      };
    }, [enabled, scene]),
  );
}

export const isSceneOnTop = () => sceneOnTop !== null;
