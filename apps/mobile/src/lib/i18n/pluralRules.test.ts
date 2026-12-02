import { getIntlLanguageTag } from './languageTag';
import { ALL_SUPPORTED_LOCALES } from './types';

const NativePluralRules = Intl.PluralRules;
const NativeLocale = Intl.Locale;
// Simulate Hermes, which has neither Intl.PluralRules nor Intl.Locale, before the
// polyfill loads.
delete (Intl as { PluralRules?: unknown }).PluralRules;
delete (Intl as { Locale?: unknown }).Locale;
// eslint-disable-next-line @typescript-eslint/no-require-imports
require('./pluralRules');
const PolyfillPluralRules = Intl.PluralRules;

afterAll(() => {
  Object.defineProperty(Intl, 'PluralRules', {
    value: NativePluralRules,
    configurable: true,
  });
  Object.defineProperty(Intl, 'Locale', { value: NativeLocale, configurable: true });
});

const COUNTS = [0, 1, 2, 3, 5, 11, 21, 22, 25, 100, 101, 1000000, 1.5];

it('installs the polyfill where Intl.PluralRules is missing', () => {
  expect(PolyfillPluralRules).not.toBe(NativePluralRules);
});

// i18next receives the Intl tag (zh-Hans, zh-Hant), not the store id.
it.each(ALL_SUPPORTED_LOCALES.map(getIntlLanguageTag))(
  '%s: the polyfill picks the same plural forms as Intl',
  (tag) => {
    const polyfill = new PolyfillPluralRules(tag);
    const native = new NativePluralRules(tag);
    expect([...polyfill.resolvedOptions().pluralCategories].sort()).toEqual(
      [...native.resolvedOptions().pluralCategories].sort(),
    );
    for (const count of COUNTS) {
      expect([count, polyfill.select(count)]).toEqual([count, native.select(count)]);
    }
  },
);
