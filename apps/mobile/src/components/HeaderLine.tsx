import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * The line under a header that sits inside a SafeAreaView. It runs to the screen's
 * edges like the scene behind it, past the side padding a camera cutout adds in
 * landscape. RTL swaps the margins the way it swaps that padding.
 */
export function HeaderLine() {
  const insets = useSafeAreaInsets();
  return (
    <View
      className="h-px bg-border"
      style={{ marginLeft: -insets.left, marginRight: -insets.right }}
    />
  );
}
