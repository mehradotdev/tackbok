import { create } from 'zustand';
import { setBackdropCover, useBackdropCoverStore } from '~/lib/backdropCover';
import { backdropCoveredNow } from './backdrop-covered';

const mockLock = create<{ isLocked: boolean | null }>(() => ({ isLocked: false }));
const mockSettings = create<{ biometricUnlockEnabled: boolean }>(() => ({
  biometricUnlockEnabled: false,
}));
jest.mock('~/lib/appLock', () => ({
  get useAppLockStore() {
    return mockLock;
  },
}));
jest.mock('~/lib/settings', () => ({
  get useSettingsStore() {
    return mockSettings;
  },
}));

beforeEach(() => {
  useBackdropCoverStore.setState({ covers: [] });
  mockLock.setState({ isLocked: false });
  mockSettings.setState({ biometricUnlockEnabled: false });
});

it('stays covered until every cover is gone', () => {
  expect(backdropCoveredNow()).toBe(false);
  setBackdropCover('sheet', true);
  setBackdropCover('dialog', true);
  setBackdropCover('sheet', true);
  setBackdropCover('sheet', false);
  expect(backdropCoveredNow()).toBe(true);
  setBackdropCover('dialog', false);
  expect(backdropCoveredNow()).toBe(false);
});

it('counts the lock cover only while app lock is on and not yet unlocked', () => {
  mockLock.setState({ isLocked: true });
  expect(backdropCoveredNow()).toBe(false);
  mockSettings.setState({ biometricUnlockEnabled: true });
  expect(backdropCoveredNow()).toBe(true);
  mockLock.setState({ isLocked: null });
  expect(backdropCoveredNow()).toBe(true);
  mockLock.setState({ isLocked: false });
  expect(backdropCoveredNow()).toBe(false);
});
