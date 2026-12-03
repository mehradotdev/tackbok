// Store screenshot sizes. `input` picks the capture set in inputs.json, `device`
// the device size, and `frame` either a drawn `device` or a frameless `card`
// (the screenshot with rounded corners and no status bar). App Store sizes are
// the 2026 required ones: 6.9" and 6.3" iPhone and 13" iPad. Tablet sets are
// portrait because Xcode 27 simulators can't be rotated from a script.
export const presets = {
  'iphone-69': {
    width: 1320,
    height: 2868,
    input: 'ios',
    device: 'phone',
    store: 'app-store',
    frame: 'device',
    folders: ['iphone-6.9'],
  },
  'iphone-63': {
    width: 1206,
    height: 2622,
    input: 'ios',
    device: 'phone',
    store: 'app-store',
    frame: 'device',
    folders: ['iphone-6.3'],
  },
  'ipad-13': {
    width: 2064,
    height: 2752,
    input: 'tablet',
    device: 'tablet',
    store: 'app-store',
    frame: 'device',
    folders: ['ipad-13'],
  },
  'play-phone': {
    width: 1080,
    height: 1920,
    input: 'android',
    device: 'phone',
    store: 'google-play',
    frame: 'card',
    folders: ['phone'],
  },
  'play-tablet': {
    width: 1600,
    height: 2560,
    input: 'tablet',
    device: 'tablet',
    store: 'google-play',
    frame: 'card',
    folders: ['tablet-7in', 'tablet-10in'],
  },
};

// Caption language → store listing locales that get the same files.
export const storeLocales = {
  en: { 'app-store': ['en-US'], 'google-play': ['en-US'] },
  sv: { 'app-store': ['sv'], 'google-play': ['sv-SE'] },
  es: { 'app-store': ['es-ES', 'es-MX'], 'google-play': ['es-ES', 'es-419'] },
  it: { 'app-store': ['it'], 'google-play': ['it-IT'] },
  fr: { 'app-store': ['fr-FR', 'fr-CA'], 'google-play': ['fr-FR', 'fr-CA'] },
};
