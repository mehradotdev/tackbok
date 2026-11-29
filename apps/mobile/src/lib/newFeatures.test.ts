import {
  featureDotKeys,
  newDotKeys,
  wasAnnouncedBefore,
  type NewFeature,
} from './newFeatures';

// Jest hoists this above the import.
jest.mock('~/lib/settings', () => ({ useSettingsStore: { getState: jest.fn() } }));

const features: NewFeature[] = [
  { id: 'themes', version: '2.0.0', surfaces: ['profileMenu', 'appearance', 'themeRow'] },
  { id: 'cloudBackup', version: '2.1.0', surfaces: ['profileMenu', 'cloudBackupRow'] },
];

describe('newDotKeys', () => {
  it('marks every surface on a feature path until it is cleared', () => {
    expect(newDotKeys('profileMenu', [], features)).toEqual([
      'profileMenu:themes@2.0.0',
      'profileMenu:cloudBackup@2.1.0',
    ]);
    expect(newDotKeys('themeRow', [], features)).toEqual(['themeRow:themes@2.0.0']);
    expect(newDotKeys('settings', [], features)).toEqual([]);
  });

  it('clears per surface, so opening the menu leaves the row markers', () => {
    const seen = ['profileMenu:themes@2.0.0', 'profileMenu:cloudBackup@2.1.0'];
    expect(newDotKeys('profileMenu', seen, features)).toEqual([]);
    expect(newDotKeys('appearance', seen, features)).toEqual(['appearance:themes@2.0.0']);
  });

  it('clears every surface once the feature is used', () => {
    const seen = featureDotKeys('themes', features);
    expect(seen).toEqual([
      'profileMenu:themes@2.0.0',
      'appearance:themes@2.0.0',
      'themeRow:themes@2.0.0',
    ]);
    expect(newDotKeys('themeRow', seen, features)).toEqual([]);
    expect(newDotKeys('profileMenu', seen, features)).toEqual([
      'profileMenu:cloudBackup@2.1.0',
    ]);
  });

  it('announces a feature again when its version is bumped', () => {
    const seen = featureDotKeys('themes', features);
    const bumped: NewFeature[] = [{ ...features[0], version: '2.2.0' }];
    expect(newDotKeys('themeRow', seen, bumped)).toEqual(['themeRow:themes@2.2.0']);
  });
});

describe('wasAnnouncedBefore', () => {
  it('only counts markers of an older version', () => {
    expect(wasAnnouncedBefore('cloudBackup', [], features)).toBe(false);
    expect(
      wasAnnouncedBefore('cloudBackup', ['settings:cloudBackup@2.1.0'], features),
    ).toBe(false);
    expect(
      wasAnnouncedBefore('cloudBackup', ['settings:cloudBackup@2.0.0'], features),
    ).toBe(true);
    expect(wasAnnouncedBefore('cloudBackup', ['settings:themes@2.0.0'], features)).toBe(
      false,
    );
  });
});
