import {
  GREETING_COUNT,
  SHOWCASE_THEMES,
  orderGreetings,
  showLength,
  showStops,
} from './show-data';
import { canShowStills } from './show-stills';

jest.mock('uniwind', () => ({ Uniwind: {} }));
jest.mock('react-native-skia', () => ({}));

test('the show stays under five seconds (WCAG 2.2.2)', () => {
  expect(showLength().total).toBeLessThan(5000);
});

test("the person's own language greets them first", () => {
  expect(orderGreetings('it').map((g) => g.word)).toEqual([
    'Grazie',
    'Thank you',
    'Gracias',
    'Merci',
    'धन्यवाद',
    '감사합니다',
  ]);
  expect(orderGreetings('en')).toHaveLength(GREETING_COUNT);
  // Swedish has no greeting of its own: the show ends on its "Tack".
  expect(orderGreetings('sv')[0]!.word).toBe('Thank you');
});

test.each(['light', ...SHOWCASE_THEMES])(
  "on %s the show starts and ends on the person's theme and never repeats it in between",
  (theme) => {
    const stops = showStops(theme).map((s) => s.themeId);
    // One stop per greeting, plus the person's theme at each end.
    expect(stops).toHaveLength(GREETING_COUNT + 2);
    expect(stops[0]).toBe(theme);
    expect(stops.at(-1)).toBe(theme);
    expect(stops.slice(1, -1)).not.toContain(theme);
    expect(new Set(stops.slice(1, -1)).size).toBe(GREETING_COUNT);
  },
);

test('stills show on portrait phones only', () => {
  expect(canShowStills(402, 874)).toBe(true);
  expect(canShowStills(874, 402)).toBe(false);
  expect(canShowStills(820, 1180)).toBe(false);
});

test('an unknown theme falls back to the default theme', () => {
  expect(showStops('gone').at(0)!.themeId).toBe('light');
});
