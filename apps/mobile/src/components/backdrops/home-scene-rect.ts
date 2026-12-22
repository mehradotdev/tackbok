import { useSyncExternalStore } from 'react';

/**
 * Where Home's scene sits in the window, so a pushed screen can draw its scene
 * in the same place (#359). HomeSceneFrame sets it on every layout; null while
 * that isn't mounted (search, a deep link), and the pushed scene then fills its
 * screen. `windowWidth` and `windowHeight` are the window's size at that layout:
 * a covered Home may not lay out again (iOS) until it shows, so after a rotation
 * or a window resize the pushed scene can tell the rect is stale.
 */
export type SceneRect = {
  x: number;
  y: number;
  width: number;
  height: number;
  windowWidth: number;
  windowHeight: number;
};

let homeSceneRect: SceneRect | null = null;
/** Whoever set the rect, so an unmounting frame can't clear a newer one's. */
let rectOwner: object | null = null;
const listeners = new Set<() => void>();

export function setHomeSceneRect(rect: SceneRect, owner: object) {
  rectOwner = owner;
  update(rect);
}

export function clearHomeSceneRect(owner: object) {
  if (owner !== rectOwner) return;
  rectOwner = null;
  update(null);
}

function update(rect: SceneRect | null) {
  if (
    rect?.x === homeSceneRect?.x &&
    rect?.y === homeSceneRect?.y &&
    rect?.width === homeSceneRect?.width &&
    rect?.height === homeSceneRect?.height &&
    rect?.windowWidth === homeSceneRect?.windowWidth &&
    rect?.windowHeight === homeSceneRect?.windowHeight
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

const getHomeSceneRect = () => homeSceneRect;

export function useHomeSceneRect(): SceneRect | null {
  return useSyncExternalStore(subscribe, getHomeSceneRect);
}
