import type { PluralRules } from '@formatjs/intl-pluralrules';

// Hermes has no Intl.PluralRules, so i18next falls back to one/other and picks
// the wrong form for few/many/two/zero ("5 дня" instead of "5 дней"). The
// polyfill installs itself only where the native implementation is missing or
// incomplete. Keep the locale data in sync with the app languages in ./types.
import '@formatjs/intl-pluralrules/polyfill.js';
// The first locale loaded becomes the polyfill's default for unmatched tags.
import '@formatjs/intl-pluralrules/locale-data/en.js';
import '@formatjs/intl-pluralrules/locale-data/ar.js';
import '@formatjs/intl-pluralrules/locale-data/de.js';
import '@formatjs/intl-pluralrules/locale-data/es.js';
import '@formatjs/intl-pluralrules/locale-data/fr.js';
import '@formatjs/intl-pluralrules/locale-data/he.js';
import '@formatjs/intl-pluralrules/locale-data/hi.js';
import '@formatjs/intl-pluralrules/locale-data/it.js';
import '@formatjs/intl-pluralrules/locale-data/ko.js';
import '@formatjs/intl-pluralrules/locale-data/ru.js';
import '@formatjs/intl-pluralrules/locale-data/sv.js';
import '@formatjs/intl-pluralrules/locale-data/zh.js';

const Polyfill = Intl.PluralRules as unknown as Partial<typeof PluralRules>;
// The locale matcher does not fall back from zh-TW (zh-Hant) to zh, so register
// the shared Chinese rules for Traditional Chinese too.
const chinese = Polyfill.localeData?.zh;
if (Polyfill.__addLocaleData && chinese) {
  Polyfill.__addLocaleData({ locale: 'zh-Hant', data: chinese });
}
