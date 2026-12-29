// Store screenshot sizes. `input` picks the capture set in inputs.json, `device`
// the device size, and `frame` either a drawn `device` or a frameless `card`
// (the screenshot with rounded corners and no status bar). App Store sizes are
// 6.3" iPhone (App Store Connect's main iPhone slot, scaled for other iPhones)
// and 13" iPad; Google Play gets a phone and a 7" tablet set. Tablet sets are
// portrait because Xcode 27 simulators can't be rotated from a script.
export const presets = {
  'iphone-63': {
    width: 1206,
    height: 2622,
    input: 'ios',
    device: 'phone',
    store: 'app-store',
    frame: 'card',
    fan: { front: 500, side: 470, spread: 325, turn: 8, drop: 30, gap: 80 },
    folders: ['iphone-6.3'],
  },
  'ipad-13': {
    width: 2064,
    height: 2752,
    input: 'tablet',
    device: 'tablet',
    store: 'app-store',
    frame: 'card',
    fan: { front: 480, side: 430, spread: 330, turn: 7, drop: 24, gap: 54 },
    folders: ['ipad-13'],
  },
  'play-phone': {
    width: 1080,
    height: 1920,
    input: 'android',
    device: 'phone',
    store: 'google-play',
    frame: 'card',
    fan: { front: 440, side: 410, spread: 325, turn: 8, drop: 26, gap: 60 },
    folders: ['phone'],
  },
  'play-tablet': {
    width: 1600,
    height: 2560,
    input: 'tablet',
    device: 'tablet',
    store: 'google-play',
    frame: 'card',
    fan: { front: 600, side: 540, spread: 350, turn: 7, drop: 30, gap: 64 },
    folders: ['tablet-7in'],
  },
};

// Caption language → store listing locales that get the same files.
export const storeLocales = {
  en: { 'app-store': ['en-US'], 'google-play': ['en-US'] },
  sv: { 'app-store': ['sv'], 'google-play': ['sv-SE'] },
  es: { 'app-store': ['es-ES', 'es-MX'], 'google-play': ['es-ES', 'es-419', 'es-US'] },
  it: { 'app-store': ['it'], 'google-play': ['it-IT'] },
  fr: { 'app-store': ['fr-FR', 'fr-CA'], 'google-play': ['fr-FR', 'fr-CA'] },
  ru: { 'app-store': ['ru'], 'google-play': ['ru-RU'] },
  pt: { 'app-store': ['pt-BR', 'pt-PT'], 'google-play': ['pt-BR', 'pt-PT'] },
  de: { 'app-store': ['de-DE'], 'google-play': ['de-DE'] },
};
