import { bladeBend, meadowBlades, meadowPathData, type MeadowBlade } from './meadow-art';

// meadowPathData is plain string work; only meadowPath needs Skia.
jest.mock('react-native-skia', () => ({ Skia: {} }));

const blade: MeadowBlade = {
  x: 100,
  base: 700,
  height: 120,
  width: 2,
  phase: 0,
  seed: false,
};

describe('meadowPathData', () => {
  it('draws a blade as two cubics from its fixed root to its bent tip', () => {
    const bend = bladeBend(blade, 0); // 0.07 * height = 8.4
    expect(bend).toBeCloseTo(8.4);
    expect(meadowPathData([blade], 0)).toBe(
      'M98 700' + 'C98 658 103.8 598 108.4 580' + 'C106 616 102 670 102 700Z',
    );
  });

  it('adds five leaf contours for a seed head', () => {
    const data = meadowPathData([{ ...blade, seed: true }], 0);
    expect(data.match(/M/g)).toHaveLength(6);
    expect(data.match(/Q/g)).toHaveLength(10);
    expect(data.match(/Z/g)).toHaveLength(6);
  });

  it('keeps coordinates to 0.1 pt so the string stays short', () => {
    const blades = meadowBlades(393, 852, 2);
    const data = meadowPathData(blades, 12.345);
    for (const value of data.match(/-?\d+(\.\d+)?/g) ?? []) {
      expect(value.split('.')[1]?.length ?? 0).toBeLessThanOrEqual(1);
    }
  });
});
