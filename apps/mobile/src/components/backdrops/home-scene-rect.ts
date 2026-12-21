/**
 * Where Home's scene sits in the window, so a pushed screen can draw its scene
 * in the same place (#359). Home lays out before anything is pushed over it,
 * so a plain module value is enough here.
 */
export type SceneRect = { y: number; height: number };

let homeSceneRect: SceneRect | null = null;

export function setHomeSceneRect(rect: SceneRect) {
  homeSceneRect = rect;
}

export function getHomeSceneRect(): SceneRect | null {
  return homeSceneRect;
}
