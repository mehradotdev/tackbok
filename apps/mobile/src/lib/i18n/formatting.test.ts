import { formatLocalizedDate, formatLocalizedTime } from './dateFormatting';
import { formatByteSize, formatLocalizedNumber } from './numberFormatting';
import { getFormattingLocale } from './formattingLocale';
import { getEffectiveLocale, getEffectiveSupportedLocale } from './store';
import { translate } from './translations';
import type { LocalePreference, TranslationKey } from './types';

let mockDevice = { languageTag: 'en-GB', regionCode: 'GB' };
let mock24hour = true;
jest.mock('expo-localization', () => ({
  getLocales: () => [mockDevice],
  getCalendars: () => [{ uses24hourClock: mock24hour }],
}));
jest.mock('~/lib/kvStorage', () => ({
  kvStorage: {
    getItem: jest.fn(async () => null),
    setItem: jest.fn(async () => {}),
  },
}));

beforeEach(() => {
  mockDevice = { languageTag: 'en-GB', regionCode: 'GB' };
  mock24hour = true;
});

it('keeps date words in the app language and respects regional order', () => {
  const t = Object.assign((key: TranslationKey) => translate('en', key), {
    locale: 'en' as const,
  });
  expect(formatLocalizedDate('2026-09-19', t)).toBe('19 Sept 2026');
  mockDevice = { languageTag: 'en-US', regionCode: 'US' };
  expect(formatLocalizedDate('2026-09-19', t)).toBe('Sep 19, 2026');
});

it('respects device 12/24-hour preference without changing stored times', () => {
  const date = new Date(2026, 8, 19, 17, 5);
  expect(formatLocalizedTime(date, 'en')).toBe('17:05');
  mock24hour = false;
  expect(formatLocalizedTime(date, 'en')).toMatch(/5:05\s*pm/i);
});

it('uses the formatting locale default digits for labels and interpolated numbers', () => {
  mockDevice = { languageTag: 'ar-EG', regionCode: 'EG' };
  expect(formatLocalizedNumber(1234, 'ar')).toBe('١٬٢٣٤');
  expect(translate('ar', 'milestone.daysOfGratitude', { count: 11 })).toContain('١١');
  expect(getFormattingLocale('en')).toBe('en-EG');
  expect(formatLocalizedNumber(1234, 'en')).toBe('1,234');
  expect(translate('en', 'milestone.daysOfGratitude', { count: 11 })).toContain('11');
});

it('formats iOS dates, numbers, and messages when Intl omits the numbering system', () => {
  mockDevice = { languageTag: 'en-IN', regionCode: 'IN' };
  const original = Intl.NumberFormat.prototype.resolvedOptions;
  const resolvedOptions = jest
    .spyOn(Intl.NumberFormat.prototype, 'resolvedOptions')
    .mockImplementation(function (this: Intl.NumberFormat) {
      const options = original.call(this);
      Reflect.deleteProperty(options, 'numberingSystem');
      return options;
    });
  try {
    expect(getFormattingLocale('en')).toBe('en-IN');
    expect(formatLocalizedNumber(123456, 'en')).toBe('1,23,456');
    expect(
      translate('en', 'onboarding.stepCurrentOfTotal', { current: 1, total: 5 }),
    ).toBe('Step 1 of 5');
    const t = Object.assign((key: TranslationKey) => translate('en', key), {
      locale: 'en' as const,
    });
    expect(() => formatLocalizedDate('2026-09-19', t)).not.toThrow();
    expect(() => formatLocalizedTime(new Date(2026, 8, 19, 17, 5), 'en')).not.toThrow();
  } finally {
    resolvedOptions.mockRestore();
  }
});

it('defaults to English when no device language or saved preference is supported', () => {
  expect(getEffectiveSupportedLocale('nl-NL', 'device')).toBe('en');
  expect(getEffectiveSupportedLocale(['nl-NL', 'ja-JP'], 'device')).toBe('en');
  expect(getEffectiveSupportedLocale(null, 'device')).toBe('en');
  expect(getEffectiveSupportedLocale('de-DE', 'unsupported' as LocalePreference)).toBe(
    'en',
  );
});

it.each([
  ['zh-Hans-CN', 'zh-CN'],
  ['zh-Hant-CN', 'zh-TW'],
  ['zh-HK', 'zh-TW'],
  ['zh-SG', 'zh-CN'],
  ['de-AT', 'de'],
  ['he-IL', 'he'],
  ['fr-FR', 'fr'],
  ['fr-CA', 'fr'],
  ['es-MX', 'es'],
  ['hi-IN', 'hi'],
  ['it-IT', 'it'],
  ['it-CH', 'it'],
  ['ko-KR', 'ko'],
  ['ru-RU', 'ru'],
  ['pt-BR', 'pt'],
  ['pt-PT', 'pt'],
  ['pt-AO', 'pt'],
  ['pt_MZ', 'pt'],
  ['sv-SE', 'sv'],
])('matches %s to %s', (device, expected) =>
  expect(getEffectiveLocale(device)).toBe(expected),
);

it('checks device language preferences in order and honors an explicit app language', () => {
  expect(getEffectiveLocale(['es-MX', 'de-AT', 'en-US'])).toBe('es');
  expect(getEffectiveLocale(['de-AT'], 'ar')).toBe('ar');
});

it('preserves the app language when native Intl rejects a synthetic region tag', () => {
  mockDevice = { languageTag: 'en-US', regionCode: 'US' };
  const supported = jest
    .spyOn(Intl.DateTimeFormat, 'supportedLocalesOf')
    .mockReturnValue([]);
  try {
    expect(getFormattingLocale('zh-CN')).toBe('zh-Hans');
  } finally {
    supported.mockRestore();
  }
});

it('formats file sizes with locale numbers and units', () => {
  expect(formatByteSize(512, 'en')).toBe('0.5 kB');
  expect(formatByteSize(640_000, 'en')).toBe('640 kB');
  expect(formatByteSize(1_234_567, 'en')).toBe('1.2 MB');
  expect(formatByteSize(31_000_000, 'en')).toBe('31 MB');
  expect(formatByteSize(2_500_000_000, 'en')).toBe('2.5 GB');
  // German uses a decimal comma.
  expect(formatByteSize(1_234_567, 'de')).toBe('1,2 MB');
});

it('rounds file sizes even when unit formatting ignores fraction digits', () => {
  // Hermes on iOS printed "138.366kB" for 138,366 bytes.
  const RealNumberFormat = Intl.NumberFormat;
  const ignoresDigits = jest
    .spyOn(Intl, 'NumberFormat')
    .mockImplementation(
      (locale, options) =>
        new RealNumberFormat(
          locale,
          options?.style === 'unit' ? { ...options, maximumFractionDigits: 20 } : options,
        ),
    );
  Object.assign(Intl.NumberFormat, {
    supportedLocalesOf: RealNumberFormat.supportedLocalesOf,
  });
  try {
    expect(formatByteSize(138_366, 'en')).toBe('138 kB');
    expect(formatByteSize(1_234_567, 'en')).toBe('1.2 MB');
    expect(formatByteSize(9_960, 'en')).toBe('10 kB');
  } finally {
    ignoresDigits.mockRestore();
  }
});
