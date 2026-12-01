import { GREETING_COUNT, orderGreetings, showLength, showStops } from './show-data';

jest.mock('uniwind', () => ({ Uniwind: {} }));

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

test("the show starts and ends on the person's theme and never repeats it in between", () => {
  const stops = showStops('denise').map((s) => s.themeId);
  expect(stops).toHaveLength(GREETING_COUNT + 2);
  expect(stops[0]).toBe('denise');
  expect(stops.at(-1)).toBe('denise');
  expect(stops.slice(1, -1)).not.toContain('denise');
  expect(new Set(stops.slice(1, -1)).size).toBe(GREETING_COUNT);
});

test('an unknown theme falls back to the default theme', () => {
  expect(showStops('gone').at(0)!.themeId).toBe('light');
});
