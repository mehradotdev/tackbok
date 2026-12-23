import { THEMES } from '~/lib/theme/themes';
import {
  DIAL,
  dialThemeIds,
  nextAutoplayIndex,
  releaseTarget,
  rubberBand,
  slotLayout,
  tappedSlot,
} from './dial-data';

// appVersion imports the settings store and Constants, which ordering never reads.
jest.mock('~/lib/settings', () => ({}));
jest.mock('expo-constants', () => ({}));

const DECEMBER = new Date('2026-12-10T12:00:00');
const MARCH = new Date('2027-03-10T12:00:00');

describe('dial order', () => {
  test('Light and Dark lead, then the new themes, then the rest; each once', () => {
    const ids = dialThemeIds(THEMES, '2.0.0', { date: MARCH });
    expect(ids.slice(0, 2)).toEqual(['light', 'dark']);
    expect(ids.slice(2, 9)).toEqual([
      'kitchenwiz',
      'denise',
      'giuseppe',
      'erika',
      'bea',
      'kristen',
      'higa',
    ]);
    expect(new Set(ids).size).toBe(THEMES.length);
    expect(ids).toHaveLength(THEMES.length);
  });

  test('in December the festive themes open the new ones', () => {
    const ids = dialThemeIds(THEMES, '2.0.0', { date: DECEMBER, festive: true });
    expect(ids.slice(0, 4)).toEqual(['light', 'dark', 'christmas', 'new-year']);
  });

  test('with festive touches off they keep their registry place', () => {
    const ids = dialThemeIds(THEMES, '2.0.0', { date: DECEMBER, festive: false });
    expect(ids.slice(2, 4)).not.toContain('christmas');
  });

  test('in a later release there is no new group', () => {
    const ids = dialThemeIds(THEMES, '2.1.0', { date: MARCH });
    expect(ids).toEqual([
      'light',
      'dark',
      ...THEMES.map((t) => t.id).filter((id) => id !== 'light' && id !== 'dark'),
    ]);
  });
});

test('autoplay steps forward and goes back to the first after the last', () => {
  expect(nextAutoplayIndex(0, 3)).toBe(1);
  expect(nextAutoplayIndex(1, 3)).toBe(2);
  expect(nextAutoplayIndex(2, 3)).toBe(0);
});

describe('slot layout', () => {
  test('the centre circle is the biggest, at the top, fully shown', () => {
    expect(slotLayout(0, 360, 1)).toEqual({ x: 0, y: 0, size: 64, opacity: 1 });
  });

  test('circles shrink, drop and fade away from the centre', () => {
    const one = slotLayout(1, 360, 1);
    const two = slotLayout(2, 360, 1);
    expect(one.size).toBe(46);
    expect(two.size).toBeLessThan(one.size);
    expect(two.y).toBeGreaterThan(one.y);
    expect(two.opacity).toBeLessThan(one.opacity);
    expect(slotLayout(DIAL.reach, 360, 1).opacity).toBe(0);
  });

  test('the next theme waits on the right, or on the left in RTL', () => {
    expect(slotLayout(1, 360, 1).x).toBeGreaterThan(0);
    expect(slotLayout(1, 360, -1).x).toBeLessThan(0);
    expect(slotLayout(-1, 360, 1).x).toBeLessThan(0);
  });

  test('sizes blend between slots', () => {
    expect(slotLayout(0.5, 360, 1).size).toBe(55);
  });
});

test('dragging past an end gives way less and less, never a full slot', () => {
  expect(rubberBand(3, 10)).toBe(3);
  expect(rubberBand(-0.5, 10)).toBeLessThan(0);
  expect(rubberBand(-0.5, 10)).toBeGreaterThan(-0.5);
  expect(rubberBand(-50, 10)).toBeGreaterThan(-0.6);
  expect(rubberBand(60, 10)).toBeLessThan(9.6);
});

test('a fling carries further with speed and stops at the ends', () => {
  expect(releaseTarget(4.2, 0, 10)).toBe(4);
  expect(releaseTarget(4.2, 10, 10)).toBe(6);
  expect(releaseTarget(4.2, -100, 10)).toBe(0);
  expect(releaseTarget(8, 100, 10)).toBe(9);
});

test('a tap picks the circle under the finger', () => {
  const radius = 360;
  const { x: one, y: down } = slotLayout(1, radius, 1);
  expect(tappedSlot(5, one, down, radius, 1, 10)).toBe(6);
  expect(tappedSlot(5, -one, down, radius, 1, 10)).toBe(4);
  expect(tappedSlot(5, one, down, radius, -1, 10)).toBe(4);
  expect(tappedSlot(9, one, 0, radius, 1, 10)).toBe(9);
});

test('a tap in the empty corners above the arc picks nothing', () => {
  const radius = 360;
  const two = slotLayout(2, radius, 1);
  expect(tappedSlot(5, two.x, two.y - two.size, radius, 1, 10)).toBe(-1);
  expect(tappedSlot(5, two.x, two.y, radius, 1, 10)).toBe(7);
});
