import { useState } from 'react';
import { I18nManager, StyleSheet, useWindowDimensions, View } from 'react-native';
import { ThemeBackdrop } from './ThemeBackdrop';
import { getHomeSceneRect, useHomeSceneRect } from './home-scene-rect';

/**
 * A pushed screen's scene, drawn where Home's sits so the two line up during
 * the fade push and pop (#359). On Android it gets its own SurfaceView, like
 * Home's, with no reveal delay over Home's scene: the push fade hides the new
 * surface's first frame. Above it the screen's own colour shows as a header strip.
 *
 * shortcut: the push fade hides the first frame only if the surface draws early
 * in it (clean on the RMX3392); if a slower phone shows a dark dip at the start
 * of a push, hold the scene at alpha 0 for its first frames.
 */
export function MatchedSceneBackdrop() {
  const homeRect = useHomeSceneRect();
  const { width: windowWidth } = useWindowDimensions();
  // Measured before a rotation or a window resize: fill the screen until Home
  // lays out again.
  const sceneRect = homeRect?.windowWidth === windowWidth ? homeRect : null;
  // With no Home scene underneath (a cold deep link), nothing hides this
  // surface's first frame, so keep the reveal. Fixed at mount: switching it
  // would remount the scene on a new surface.
  const [reveal] = useState(() => getHomeSceneRect() === null);
  // The rect's x is physical; in RTL `left` is measured from the right edge.
  const swapsSides = I18nManager.isRTL && I18nManager.doLeftAndRightSwapInRTL;
  return (
    <View
      pointerEvents="none"
      style={
        sceneRect
          ? {
              position: 'absolute',
              left: swapsSides
                ? windowWidth - sceneRect.x - sceneRect.width
                : sceneRect.x,
              width: sceneRect.width,
              top: sceneRect.y,
              height: sceneRect.height,
            }
          : StyleSheet.absoluteFill
      }>
      <ThemeBackdrop underHeader surface reveal={reveal} />
      {/* The strip above is the screen's colour; fade the scene's top edge
          into it so no hard line shows where a scene's sky differs. */}
      <View className="absolute inset-x-0 top-0 h-16 bg-linear-to-b from-background to-background/0" />
    </View>
  );
}
