import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** Android 11 (API 30) added the CONFIRM haptic; older versions reject it. */
const ANDROID_CONFIRM_MIN_SDK = 30;

/**
 * A short "it worked" tap for milestones and completed purchases.
 *
 * Android gets the system CONFIRM haptic (View.performHapticFeedback), not
 * `notificationAsync`, which there plays a raw Vibrator pattern that ignores
 * the touch-feedback setting. CONFIRM honours that setting and needs no
 * permission. Android 8–10 have no CONFIRM, so they stay silent as before.
 */
export function playSuccessHaptic(): void {
  if (Platform.OS === 'ios') {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {},
    );
  } else if (Platform.OS === 'android' && Platform.Version >= ANDROID_CONFIRM_MIN_SDK) {
    void Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm).catch(
      () => {},
    );
  }
}

/**
 * A light tick for a dial or slider passing a step. Android uses the system
 * CLOCK_TICK, which honours the touch-feedback setting.
 */
export function playTickHaptic(): void {
  if (Platform.OS === 'ios') {
    void Haptics.selectionAsync().catch(() => {});
  } else if (Platform.OS === 'android') {
    void Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Clock_Tick).catch(
      () => {},
    );
  }
}
