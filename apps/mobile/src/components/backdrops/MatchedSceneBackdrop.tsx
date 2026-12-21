import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemeBackdrop } from './ThemeBackdrop';
import { getHomeSceneRect } from './home-scene-rect';

/**
 * A pushed screen's scene, drawn where Home's sits so the two line up during
 * the fade push and pop (#359). On Android it gets its own SurfaceView, like
 * Home's, with no reveal delay: the push fade hides the new surface's first
 * frame. Above it the screen's own colour shows as a header strip.
 */
export function MatchedSceneBackdrop() {
  const [sceneRect] = useState(getHomeSceneRect);
  return (
    <View
      pointerEvents="none"
      style={
        sceneRect
          ? {
              position: 'absolute',
              left: 0,
              right: 0,
              top: sceneRect.y,
              height: sceneRect.height,
            }
          : StyleSheet.absoluteFill
      }>
      <ThemeBackdrop underHeader surface reveal={false} />
      {/* The strip above is the screen's colour; fade the scene's top edge
          into it so no hard line shows where a scene's sky differs. */}
      <View className="absolute inset-x-0 top-0 h-16 bg-linear-to-b from-background to-background/0" />
    </View>
  );
}
