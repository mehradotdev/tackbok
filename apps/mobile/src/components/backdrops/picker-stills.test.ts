import { PICKER_STILLS, pickerStillFor } from './picker-stills';

describe('pickerStillFor', () => {
  it('uses the phone still for a two-column phone card', () => {
    expect(pickerStillFor('bea', 176, 160)).toBe(PICKER_STILLS.bea.phone);
    // Larger text makes the card taller.
    expect(pickerStillFor('bea', 176, 260)).toBe(PICKER_STILLS.bea.phone);
  });

  it('uses the tablet still for a wide card', () => {
    expect(pickerStillFor('bea', 380, 170)).toBe(PICKER_STILLS.bea.tablet);
  });

  it('copes with a card not laid out yet', () => {
    expect(pickerStillFor('bea', 0, 0)).toBe(PICKER_STILLS.bea.phone);
  });
});
