import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { ThemeBackdrop } from './ThemeBackdrop';
import { useHomeSceneRect } from './home-scene-rect';
import { isSceneOnTop } from './scene-on-top';

/**
 * A pushed screen's scene, drawn where Home's sits so the two line up during
 * the push and pop (#359). On Android it gets its own SurfaceView, like Home's.
 * Above it the screen's own colour shows as a header strip.
 *
 * shortcut: over another scene the push fade hides the new surface's first
 * frame only if it draws early in the fade (clean on the RMX3392); if a slower
 * phone shows a dark dip at the start of a push, hold the scene at alpha 0 for
 * its first frames.
 */
export function MatchedSceneBackdrop() {
  const homeRect = useHomeSceneRect();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  // From before a rotation or a window resize: fill the screen until Home lays
  // out again.
  const sceneRect =
    homeRect?.windowWidth === windowWidth && homeRect.windowHeight === windowHeight
      ? homeRect
      : null;
  // Over a scene (Home, a date's entries), that scene shows through until this
  // surface draws and after it is gone. Over any other screen (Insights,
  // Settings, search, a cold deep link) black would. On the way in the scene
  // waits and fades in late, as Home's does. On the way back one black frame
  // (~20 ms) can show at the end of the fade; that is accepted for the CPU the
  // surface saves. Fixed at mount: switching would remount the scene. Only
  // right for a push: `router.replace` would take the scene underneath away.
  const [overScene] = useState(isSceneOnTop);
  return (
    <View
      pointerEvents="none"
      style={
        sceneRect
          ? {
              position: 'absolute',
              // Edge to edge, under a camera cutout too, like Home's.
              left: 0,
              right: 0,
              top: sceneRect.y,
              height: sceneRect.height,
            }
          : StyleSheet.absoluteFill
      }>
      <ThemeBackdrop underHeader surface reveal={!overScene} />
      {/* The strip above is the screen's colour; fade the scene's top edge
          into it so no hard line shows where a scene's sky differs. */}
      <View className="absolute inset-x-0 top-0 h-16 bg-linear-to-b from-background to-background/0" />
    </View>
  );
}
