import { formatVersionLabel, type RunningUpdate } from './versionLabel';

const OTA: RunningUpdate = {
  isEnabled: true,
  isEmbeddedLaunch: false,
  updateId: '0A1B2C3D-4e5f-4a7b-8c9d-0e1f2a3b4c5d',
  // Local noon, so the expected dates hold in every time zone.
  createdAt: new Date(2026, 11, 10, 12, 0),
};

/** Shows the bidi controls so the expected strings stay readable. */
function visible(label: string): string {
  return label
    .replace(/\u2068/g, '<')
    .replace(/\u2069/g, '>')
    .replace(/\u200E/g, '[LTR]')
    .replace(/\u200F/g, '[RTL]');
}

test('the store build’s own code shows the version only', () => {
  expect(
    formatVersionLabel('2.0.0 (18)', { ...OTA, isEmbeddedLaunch: true }, 'en', false),
  ).toBe('2.0.0 (18)');
});

test('updates disabled (development builds) show the version only', () => {
  const disabled = {
    isEnabled: false,
    isEmbeddedLaunch: true,
    updateId: null,
    createdAt: null,
  };
  expect(formatVersionLabel('2.0.0 (18)', disabled, 'en', false)).toBe('2.0.0 (18)');
  expect(
    formatVersionLabel('2.0.0 (18)', { ...OTA, isEnabled: false }, 'en', false),
  ).toBe('2.0.0 (18)');
});

test('a missing or unreadable update ID shows the version only', () => {
  expect(formatVersionLabel('2.0.0 (18)', { ...OTA, updateId: null }, 'en', false)).toBe(
    '2.0.0 (18)',
  );
  expect(
    formatVersionLabel('2.0.0 (18)', { ...OTA, updateId: 'not-an-id' }, 'en', false),
  ).toBe('2.0.0 (18)');
});

test('an OTA launch adds the date and the short update ID', () => {
  expect(visible(formatVersionLabel('2.0.0 (18)', OTA, 'en', false))).toBe(
    '[LTR]<2.0.0 (18)> · <Dec 10, 2026> · <0a1b2c3>',
  );
});

test('the date follows the app locale', () => {
  expect(visible(formatVersionLabel('2.0.0 (18)', OTA, 'de', false))).toBe(
    '[LTR]<2.0.0 (18)> · <10.12.2026> · <0a1b2c3>',
  );
});

// Arabic dates carry their own right-to-left marks, which stay inside the isolate.
test.each(['he', 'ar'])(
  'an RTL language (%s) keeps the order and starts the line right to left',
  (locale) => {
    const label = formatVersionLabel('2.0.0 (18)', OTA, locale, true);
    const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(
      OTA.createdAt!,
    );
    expect(visible(label)).toBe(`[RTL]<2.0.0 (18)> · <${visible(date)}> · <0a1b2c3>`);
  },
);

test.each([
  ['missing', null],
  ['invalid', new Date('not a date')],
])('a %s creation date leaves the date out', (_name, createdAt) => {
  expect(
    visible(formatVersionLabel('2.0.0 (18)', { ...OTA, createdAt }, 'en', false)),
  ).toBe('[LTR]<2.0.0 (18)> · <0a1b2c3>');
});
