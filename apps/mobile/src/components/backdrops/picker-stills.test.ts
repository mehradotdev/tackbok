import { THEMES } from '~/lib/theme/themes';
import { PICKER_STILLS, isWideCard } from './picker-stills';

describe('isWideCard', () => {
  it('picks the phone still for a two-column phone card', () => {
    expect(isWideCard(176, 160)).toBe(false);
    // Larger text makes the card taller.
    expect(isWideCard(176, 260)).toBe(false);
  });

  it('picks the tablet still for a wide card', () => {
    expect(isWideCard(380, 170)).toBe(true);
    expect(isWideCard(294, 160)).toBe(true);
  });

  it('splits at 1.65 : 1', () => {
    expect(isWideCard(165, 100)).toBe(false);
    expect(isWideCard(166, 100)).toBe(true);
  });
});

describe('PICKER_STILLS', () => {
  it('has two distinct stills for every theme with a backdrop', () => {
    const ids = THEMES.flatMap((theme) => (theme.backdropId ? [theme.backdropId] : []));
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      expect(PICKER_STILLS[id].phone).toBeDefined();
      expect(PICKER_STILLS[id].tablet).toBeDefined();
      expect(PICKER_STILLS[id].phone).not.toBe(PICKER_STILLS[id].tablet);
    }
  });
});
