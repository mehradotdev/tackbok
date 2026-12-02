import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { playSuccessHaptic } from './haptics';

jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(() => Promise.resolve()),
  performAndroidHapticsAsync: jest.fn(() => Promise.resolve()),
  NotificationFeedbackType: { Success: 'success' },
  AndroidHaptics: { Confirm: 'confirm' },
}));
jest.mock('react-native', () => ({ Platform: { OS: 'ios', Version: 0 } }));

const platform = Platform as { OS: string; Version: number | string };

beforeEach(() => jest.clearAllMocks());

test('iOS plays the success notification haptic', () => {
  platform.OS = 'ios';
  platform.Version = '18.0';
  playSuccessHaptic();
  expect(Haptics.notificationAsync).toHaveBeenCalledWith('success');
  expect(Haptics.performAndroidHapticsAsync).not.toHaveBeenCalled();
});

test('Android 11+ plays the system confirm haptic, not a vibration', () => {
  platform.OS = 'android';
  platform.Version = 30;
  playSuccessHaptic();
  expect(Haptics.performAndroidHapticsAsync).toHaveBeenCalledWith('confirm');
  expect(Haptics.notificationAsync).not.toHaveBeenCalled();
});

test('Android 8–10 have no confirm haptic and stay silent', () => {
  platform.OS = 'android';
  platform.Version = 29;
  playSuccessHaptic();
  expect(Haptics.performAndroidHapticsAsync).not.toHaveBeenCalled();
  expect(Haptics.notificationAsync).not.toHaveBeenCalled();
});

test.each([
  ['ios', '18.0', Haptics.notificationAsync],
  ['android', 34, Haptics.performAndroidHapticsAsync],
] as const)('a failed %s haptic never surfaces as an error', async (os, version, api) => {
  platform.OS = os;
  platform.Version = version;
  const unhandled = jest.fn();
  process.on('unhandledRejection', unhandled);
  try {
    jest.mocked(api).mockRejectedValueOnce(new Error('unsupported'));
    expect(() => playSuccessHaptic()).not.toThrow();
    // Let the rejection settle so an uncaught one would be reported.
    await new Promise((resolve) => setImmediate(resolve));
    expect(api).toHaveBeenCalledTimes(1);
    expect(unhandled).not.toHaveBeenCalled();
  } finally {
    process.off('unhandledRejection', unhandled);
  }
});

test('web does nothing', () => {
  platform.OS = 'web';
  platform.Version = 34;
  playSuccessHaptic();
  expect(Haptics.notificationAsync).not.toHaveBeenCalled();
  expect(Haptics.performAndroidHapticsAsync).not.toHaveBeenCalled();
});
