import { ALL_SUPPORTED_LOCALES } from './types';

const NativePluralRules = Intl.PluralRules;
// Simulate Hermes, which has no Intl.PluralRules, before the polyfill loads.
delete (Intl as { PluralRules?: unknown }).PluralRules;
// eslint-disable-next-line @typescript-eslint/no-require-imports
require('./pluralRules');
const PolyfillPluralRules = Intl.PluralRules;

afterAll(() => {
  Object.defineProperty(Intl, 'PluralRules', {
    value: NativePluralRules,
    configurable: true,
  });
});

const COUNTS = [0, 1, 2, 3, 5, 11, 21, 22, 25, 100, 101, 1000000, 1.5];

it('installs the polyfill where Intl.PluralRules is missing', () => {
  expect(PolyfillPluralRules).not.toBe(NativePluralRules);
});

it.each(ALL_SUPPORTED_LOCALES)(
  '%s: the polyfill picks the same plural forms as Intl',
  (locale) => {
    const polyfill = new PolyfillPluralRules(locale);
    const native = new NativePluralRules(locale);
    expect([...polyfill.resolvedOptions().pluralCategories].sort()).toEqual(
      [...native.resolvedOptions().pluralCategories].sort(),
    );
    for (const count of COUNTS)
      expect([count, polyfill.select(count)]).toEqual([count, native.select(count)]);
  },
);
