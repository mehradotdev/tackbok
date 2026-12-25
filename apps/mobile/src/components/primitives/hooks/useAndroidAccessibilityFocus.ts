import * as React from 'react';
import { AccessibilityInfo, Platform, type HostInstance } from 'react-native';

/**
 * Moves TalkBack into a dialog when it opens. Dialogs shown through the portal
 * are not a new window to Android, so focus would stay on the screen behind.
 * iOS needs nothing: FullWindowOverlay moves VoiceOver.
 *
 * The title gets the focus. TalkBack ignores the content container unless the
 * container has text of its own, so it is only the fallback without a title.
 */
export function useAndroidAccessibilityFocus(
  open: boolean,
  titleRef: React.RefObject<HostInstance | null>,
  contentRef: React.RefObject<HostInstance | null>,
) {
  React.useEffect(() => {
    if (!open || Platform.OS !== 'android') return;
    // The portal attaches the content a moment after `open` changes.
    const timeout = setTimeout(() => {
      const target = titleRef.current ?? contentRef.current;
      if (target) AccessibilityInfo.sendAccessibilityEvent(target, 'focus');
    }, 100);
    return () => clearTimeout(timeout);
  }, [contentRef, open, titleRef]);
}
