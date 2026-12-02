import { THEMES, THEME_IDS } from './registry';
import { NEW_THEMES, groupThemes } from './newThemes';

// appVersion imports the settings store and Constants, which grouping never reads.
jest.mock('~/lib/settings', () => ({}));
jest.mock('expo-constants', () => ({}));

const listed = new Set<string>(NEW_THEMES.ids);
const ids = (themes: readonly { id: string }[]) => themes.map((theme) => theme.id);
const JULY = new Date(2026, 6, 15);
const DECEMBER = new Date(2026, 11, 20);
const JANUARY = new Date(2027, 0, 3);

describe('NEW_THEMES', () => {
  it('lists only existing themes, once each', () => {
    expect(NEW_THEMES.ids.every((id) => THEME_IDS.includes(id))).toBe(true);
    expect(listed.size).toBe(NEW_THEMES.ids.length);
  });
});

describe('groupThemes', () => {
  it('moves the new themes into their own group, keeping registry order', () => {
    const { newThemes, otherThemes } = groupThemes(THEMES, NEW_THEMES.version, {
      date: JULY,
    });
    expect(ids(newThemes)).toEqual(ids(THEMES).filter((id) => listed.has(id)));
    expect(ids(otherThemes)).toEqual(ids(THEMES).filter((id) => !listed.has(id)));
    // Every theme appears exactly once, so the radio group has no duplicates.
    expect([...ids(newThemes), ...ids(otherThemes)].sort()).toEqual(ids(THEMES).sort());
  });

  it('shows the section for every patch of the listed minor version', () => {
    const { newThemes } = groupThemes(THEMES, '2.0.7', { date: JULY });
    expect(newThemes).toHaveLength(NEW_THEMES.ids.length);
  });

  it.each(['2.1.0', '3.0.0', '1.9.9', null, 'not a version'])(
    'shows no section in %s',
    (version) => {
      const { newThemes, otherThemes } = groupThemes(THEMES, version, { date: JULY });
      expect(newThemes).toEqual([]);
      expect(ids(otherThemes)).toEqual(ids(THEMES));
    },
  );

  it.each([DECEMBER, JANUARY])(
    'puts the festive themes first in the holidays',
    (date) => {
      const { newThemes } = groupThemes(THEMES, '2.0.0', { date });
      expect(ids(newThemes).slice(0, 2)).toEqual(['christmas', 'new-year']);
      expect(newThemes).toHaveLength(NEW_THEMES.ids.length);
    },
  );

  it('keeps registry order in the holidays when festive touches are off', () => {
    const inJuly = groupThemes(THEMES, '2.0.0', { date: JULY });
    const offInDecember = groupThemes(THEMES, '2.0.0', {
      date: DECEMBER,
      festive: false,
    });
    expect(ids(offInDecember.newThemes)).toEqual(ids(inJuly.newThemes));
  });

  it('ignores listed ids that no longer exist', () => {
    const { newThemes } = groupThemes(THEMES, '2.1.0', {
      date: JULY,
      // A theme removed later must not break the picker.
      newThemes: { version: '2.1.0', ids: ['light', 'gone' as never] },
    });
    expect(ids(newThemes)).toEqual(['light']);
  });
});
