import { useEffect, useState, type ReactNode } from 'react';
import { Dimensions, View } from 'react-native';
import {
  clearHomeSceneRect,
  setHomeSceneRect,
} from '~/components/backdrops/home-scene-rect';

/**
 * Home's area below the header, which the timeline and its scene fill. Must be a
 * direct child of Home's SafeAreaView: that view fills the window, so this
 * layout is the scene's place in it, and a changed side inset (a phone turned
 * from one landscape side to the other) moves this view and lays it out again.
 */
export function HomeSceneFrame({ children }: { children: ReactNode }) {
  const [owner] = useState(() => ({}));
  // Without it (search, onboarding) a pushed scene fills its screen.
  useEffect(() => () => clearHomeSceneRect(owner), [owner]);
  return (
    <View
      className="relative flex-1 w-full"
      onLayout={({ nativeEvent: { layout } }) => {
        const window = Dimensions.get('window');
        setHomeSceneRect(
          { ...layout, windowWidth: window.width, windowHeight: window.height },
          owner,
        );
      }}>
      {children}
    </View>
  );
}
