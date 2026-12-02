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

test('a failed haptic never surfaces as an error', async () => {
  platform.OS = 'android';
  platform.Version = 34;
  jest
    .mocked(Haptics.performAndroidHapticsAsync)
    .mockRejectedValueOnce(new Error('unsupported'));
  expect(() => playSuccessHaptic()).not.toThrow();
  await Promise.resolve();
});

test('web does nothing', () => {
  platform.OS = 'web';
  playSuccessHaptic();
  expect(Haptics.notificationAsync).not.toHaveBeenCalled();
  expect(Haptics.performAndroidHapticsAsync).not.toHaveBeenCalled();
});
