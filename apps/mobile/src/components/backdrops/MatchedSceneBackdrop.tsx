import { useState } from 'react';
import { I18nManager, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemeBackdrop } from './ThemeBackdrop';
import { useHomeSceneRect } from './home-scene-rect';
import { isSceneOnTop } from './scene-on-top';

/**
 * A pushed screen's scene, drawn where Home's sits so the two line up during
 * the push and pop (#359). Over another scene on Android it gets its own
 * SurfaceView, like Home's. Above it the screen's own colour shows as a header strip.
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
  // Settings, a cold deep link) black would, so the scene keeps its normal
  // canvas there. Fixed at mount: switching would remount the scene. Only right
  // for a push: `router.replace` would take the scene underneath away.
  const [surface] = useState(isSceneOnTop);
  // The side insets are this screen's own, which match Home's: a covered Home
  // still has the old ones after a turn from one landscape side to the other.
  // They are physical sides; in RTL `left` is measured from the right edge.
  const insets = useSafeAreaInsets();
  const swapsSides = I18nManager.isRTL && I18nManager.doLeftAndRightSwapInRTL;
  return (
    <View
      pointerEvents="none"
      style={
        sceneRect
          ? {
              position: 'absolute',
              left: swapsSides ? insets.right : insets.left,
              right: swapsSides ? insets.left : insets.right,
              top: sceneRect.y,
              height: sceneRect.height,
            }
          : StyleSheet.absoluteFill
      }>
      <ThemeBackdrop underHeader surface={surface} reveal={false} />
      {/* The strip above is the screen's colour; fade the scene's top edge
          into it so no hard line shows where a scene's sky differs. */}
      <View className="absolute inset-x-0 top-0 h-16 bg-linear-to-b from-background to-background/0" />
    </View>
  );
}
