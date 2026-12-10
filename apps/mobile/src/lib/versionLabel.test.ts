import { formatVersionLabel, type RunningUpdate } from './versionLabel';

const OTA: RunningUpdate = {
  isEnabled: true,
  isEmbeddedLaunch: false,
  // Local noon, so the expected dates hold in every time zone.
  createdAt: new Date(2026, 11, 10, 12, 0),
};
const EMBEDDED: RunningUpdate = { ...OTA, isEmbeddedLaunch: true };
const COMMIT = '0a1b2c3';

/** Shows the bidi controls so the expected strings stay readable. */
function visible(label: string): string {
  return label
    .replace(/\u2068/g, '<')
    .replace(/\u2069/g, '>')
    .replace(/\u200E/g, '[LTR]')
    .replace(/\u200F/g, '[RTL]');
}

test('an OTA launch adds the date and the commit', () => {
  expect(visible(formatVersionLabel('2.0.0 (18)', OTA, COMMIT, 'en', false))).toBe(
    '[LTR]<2.0.0 (18)> · <Dec 10, 2026> · <0a1b2c3>',
  );
});

test('the store build’s own code adds its build commit', () => {
  expect(visible(formatVersionLabel('2.0.0 (18)', EMBEDDED, COMMIT, 'en', false))).toBe(
    '[LTR]<2.0.0 (18)> · <0a1b2c3>',
  );
});

test('updates disabled (development builds) add the commit only', () => {
  const disabled = { isEnabled: false, isEmbeddedLaunch: true, createdAt: null };
  expect(
    visible(formatVersionLabel('2.0.0 (18)', disabled, '0a1b2c3+', 'en', false)),
  ).toBe('[LTR]<2.0.0 (18)> · <0a1b2c3+>');
  expect(
    visible(
      formatVersionLabel('2.0.0 (18)', { ...OTA, isEnabled: false }, COMMIT, 'en', false),
    ),
  ).toBe('[LTR]<2.0.0 (18)> · <0a1b2c3>');
});

test.each([
  ['missing', undefined],
  ['empty', ''],
  ['not a short commit', '0A1B2C3'],
  ['too long', '0a1b2c3d'],
  ['not a string', 123],
])('a %s commit is left out', (_name, gitCommit) => {
  expect(visible(formatVersionLabel('2.0.0 (18)', OTA, gitCommit, 'en', false))).toBe(
    '[LTR]<2.0.0 (18)> · <Dec 10, 2026>',
  );
  expect(formatVersionLabel('2.0.0 (18)', EMBEDDED, gitCommit, 'en', false)).toBe(
    '2.0.0 (18)',
  );
});

test('the date follows the app locale', () => {
  expect(visible(formatVersionLabel('2.0.0 (18)', OTA, COMMIT, 'de', false))).toBe(
    '[LTR]<2.0.0 (18)> · <10.12.2026> · <0a1b2c3>',
  );
});

// Arabic dates carry their own right-to-left marks, which stay inside the isolate.
test.each(['he', 'ar'])(
  'an RTL language (%s) keeps the order and starts the line right to left',
  (locale) => {
    const label = formatVersionLabel('2.0.0 (18)', OTA, COMMIT, locale, true);
    const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(
      OTA.createdAt!,
    );
    expect(visible(label)).toBe(`[RTL]<2.0.0 (18)> · <${visible(date)}> · <0a1b2c3>`);
    expect(
      visible(formatVersionLabel('2.0.0 (18)', EMBEDDED, COMMIT, locale, true)),
    ).toBe('[RTL]<2.0.0 (18)> · <0a1b2c3>');
    // An all-digit or dirty commit stays one isolated part.
    expect(
      visible(formatVersionLabel('2.0.0 (18)', EMBEDDED, '1234567+', locale, true)),
    ).toBe('[RTL]<2.0.0 (18)> · <1234567+>');
  },
);

test.each([
  ['missing', null],
  ['invalid', new Date('not a date')],
])('a %s creation date leaves the date out', (_name, createdAt) => {
  expect(
    visible(formatVersionLabel('2.0.0 (18)', { ...OTA, createdAt }, COMMIT, 'en', false)),
  ).toBe('[LTR]<2.0.0 (18)> · <0a1b2c3>');
});
