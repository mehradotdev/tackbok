import { useSyncExternalStore } from 'react';

/**
 * Where Home's scene sits in the window, so a pushed screen can draw its scene
 * in the same place (#359). Home measures it on every layout, so a screen
 * pushed over Home follows a rotation or a window resize; null while Home's
 * timeline isn't mounted (search, loading, a deep link), and the pushed scene
 * then fills its screen.
 */
export type SceneRect = { x: number; y: number; width: number; height: number };

let homeSceneRect: SceneRect | null = null;
const listeners = new Set<() => void>();

export function setHomeSceneRect(rect: SceneRect | null) {
  if (
    rect?.x === homeSceneRect?.x &&
    rect?.y === homeSceneRect?.y &&
    rect?.width === homeSceneRect?.width &&
    rect?.height === homeSceneRect?.height
  )
    return;
  homeSceneRect = rect;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getHomeSceneRect = () => homeSceneRect;

export function useHomeSceneRect(): SceneRect | null {
  return useSyncExternalStore(subscribe, getHomeSceneRect);
}
