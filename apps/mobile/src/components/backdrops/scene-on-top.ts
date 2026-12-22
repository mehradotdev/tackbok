import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

/** The scene on a surface on the focused screen; null while it has none. */
let sceneOnTop: object | null = null;

/**
 * Rendered with a scene on a surface: marks it as the one on the focused screen,
 * until the screen blurs or the scene goes. A screen being pushed reads the mark
 * while it first renders, before the screen under it blurs. `revealMs` is how
 * long after mounting the scene takes to show; until then there is nothing to
 * see through a new surface. Key it by scene, so a theme change starts over.
 * shortcut: Denise's first scene waits for her stills and can show later than
 * this; mark it from her own reveal if a push right after a cold start flashes.
 */
export function SceneOnTop({ revealMs }: { revealMs: number }) {
  const [scene] = useState(() => ({ shownAt: performance.now() + revealMs }));
  useFocusEffect(
    useCallback(() => {
      const mark = () => {
        sceneOnTop = scene;
      };
      const wait = scene.shownAt - performance.now();
      const timer = wait > 0 ? setTimeout(mark, wait) : undefined;
      if (timer === undefined) mark();
      return () => {
        clearTimeout(timer);
        // The other screen's scene may already be marked.
        if (sceneOnTop === scene) sceneOnTop = null;
      };
    }, [scene]),
  );
  return null;
}

export const isSceneOnTop = () => sceneOnTop !== null;
