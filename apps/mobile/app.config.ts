import { execFileSync } from 'node:child_process';
import type { ExpoConfig } from 'expo/config';

import englishLocale from './locales/en.json';

// Shared CommonJS config is also loaded by React Native autolinking.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { androidStore, galaxyBillingMode } = require('./config/android-store');
const { version } = require('./package.json');
// Expo's config loader only resolves TypeScript files by their full path.
const {
  ALTERNATE_APP_ICONS,
  BETA_ALTERNATE_APP_ICONS,
}: typeof import('./src/lib/appIcon/icons') =
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('./src/lib/appIcon/icons.ts');

const IS_BETA = process.env.APP_VARIANT === 'beta';
// app.config.test.ts keeps native declarations aligned with ALL_SUPPORTED_LOCALES.
const nativeLocales = [
  'en',
  'es',
  'ar',
  'he',
  'fr',
  'de',
  'ru',
  'pt',
  'it',
  'hi',
  'ko',
  'sv',
  'zh-Hans',
  'zh-Hant',
];
// Expo uses these keys verbatim as <locale>.lproj folder names.
const locales = Object.fromEntries(
  nativeLocales.map((locale) => {
    const path = `./locales/${locale}.json`;
    if (!IS_BETA) return [locale, path];
    // Localized InfoPlist.strings override the main plist, including the beta name.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const strings: typeof englishLocale = require(path);
    return [locale, { ios: { ...strings.ios, CFBundleDisplayName: 'Tackbok (Beta)' } }];
  }),
);
const GOOGLE_OAUTH = IS_BETA
  ? {
      androidClientId:
        '771958263851-rtbv0o1v10lnpiag8q1lrvbdkrajjbpj.apps.googleusercontent.com',
      iosClientId:
        '771958263851-87ehodu2jreg8t57kgcmnd7fsn7ess8o.apps.googleusercontent.com',
      iosRedirectScheme:
        'com.googleusercontent.apps.771958263851-87ehodu2jreg8t57kgcmnd7fsn7ess8o',
    }
  : {
      androidClientId:
        '771958263851-3oat281bkoaf37a6998t5n5cg2v6fofe.apps.googleusercontent.com',
      iosClientId:
        '771958263851-dvits2qk2kbvinc4un2n172msnotten2.apps.googleusercontent.com',
      iosRedirectScheme:
        'com.googleusercontent.apps.771958263851-dvits2qk2kbvinc4un2n172msnotten2',
    };

/** Runs git in this folder; null when git, the repository or the command fails. */
function git(...args: string[]): string | null {
  try {
    return execFileSync('git', ['--no-optional-locks', ...args], {
      cwd: __dirname,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 2000,
    }).trim();
  } catch {
    return null;
  }
}

/**
 * The commit this config is evaluated from, shown in Settings → Version number.
 * Every `eas update`, build and Metro start evaluates it again, so the same code
 * shows the same 7-character commit on every platform and store.
 *
 * A trailing `+` marks uncommitted or untracked changes in this app folder
 * (including its docs and tests, to keep the check simple) or in the root
 * manifest, lockfile, Bun config and patches, so a website-only edit does not
 * add it. EAS builds (cloud and `eas build --local`) use the commit EAS records
 * instead: their archive is a `git clone --no-checkout` with the working tree
 * copied on top, so git there sees every file as changed.
 */
function getGitCommit(): string | undefined {
  if (process.env.EAS_BUILD) {
    const easCommit = process.env.EAS_BUILD_GIT_COMMIT_HASH;
    return easCommit && /^[0-9a-f]{7,40}$/.test(easCommit)
      ? easCommit.slice(0, 7)
      : undefined;
  }
  const head = git('rev-parse', 'HEAD');
  if (head && /^[0-9a-f]{40}$/.test(head)) {
    const changes = git(
      'status',
      '--porcelain',
      '--',
      '.',
      ':/package.json',
      ':/bun.lock',
      ':/bunfig.toml',
      ':/patches',
    );
    // A failed status check is not proof of a clean tree.
    return `${head.slice(0, 7)}${changes === '' ? '' : '+'}`;
  }
  return undefined;
}

// Beta builds get blueprint-styled icons so both installs are distinguishable.
const ICON_SUFFIX = IS_BETA ? '-beta' : '';

const config: ExpoConfig = {
  version,
  name: IS_BETA ? 'Tackbok (Beta)' : 'Tackbok',
  locales,
  slug: 'tackbok',
  scheme: IS_BETA ? 'tackbok-beta' : 'tackbok',
  userInterfaceStyle: 'automatic',
  orientation: 'default',
  // Window background behind the splash hand-off; matches the native splash.
  backgroundColor: '#000000',
  icon: `./assets/icons/ios-light${ICON_SUFFIX}.png`,
  owner: 'mehradotdev',
  android: {
    package: IS_BETA ? 'dev.mehra.tackbok.beta' : 'dev.mehra.tackbok',
    // A Galaxy update must never be accepted by a Google binary (or vice versa).
    ...(androidStore === 'samsung'
      ? { runtimeVersion: `${version}-galaxy-${galaxyBillingMode.toLowerCase()}` }
      : {}),
    adaptiveIcon: {
      foregroundImage: `./assets/icons/adaptive-icon${ICON_SUFFIX}.png`,
      monochromeImage: './assets/icons/adaptive-icon.png',
      ...(IS_BETA
        ? { backgroundImage: './assets/icons/adaptive-icon-beta-background.png' }
        : {}),
      backgroundColor: IS_BETA ? '#184E96' : '#E4D7B0',
    },
  },
  ios: {
    bundleIdentifier: IS_BETA ? 'dev.mehra.tackbok.beta' : 'dev.mehra.tackbok',
    supportsTablet: true,
    icon: {
      // The beta blueprint icon uses the same artwork in light and dark mode.
      dark: IS_BETA ? './assets/icons/ios-light-beta.png' : './assets/icons/ios-dark.png',
      light: `./assets/icons/ios-light${ICON_SUFFIX}.png`,
      tinted: './assets/icons/ios-tinted.png',
    },
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      CFBundleURLTypes: [
        {
          CFBundleURLName: 'Tackbok',
          CFBundleURLSchemes: [IS_BETA ? 'tackbok-beta' : 'tackbok'],
        },
        {
          CFBundleURLName: 'Google OAuth',
          CFBundleURLSchemes: [GOOGLE_OAUTH.iosRedirectScheme],
        },
      ],
    },
  },
  web: {
    output: 'static',
  },
  plugins: [
    [
      'expo-build-properties',
      {
        android: {
          // React Native Skia 3 renders through Dawn/Vulkan and requires API 26.
          minSdkVersion: 26,
          enableMinifyInReleaseBuilds: true,
          enableShrinkResourcesInReleaseBuilds: true,
        },
      },
    ],
    './plugins/withAndroidReleaseOptimization',
    './plugins/withOkHttpVersion',
    'expo-asset',
    'expo-router',
    'expo-background-task',
    './plugins/withAndroidBackgroundWork',
    'expo-system-ui',
    [
      'expo-splash-screen',
      {
        // Same in light and dark mode: cream (#E9DFC5) logo on black.
        image: './assets/icons/splash-icon-light.png',
        imageWidth: 200,
        backgroundColor: '#000000',
      },
    ],
    [
      'expo-sqlite',
      {
        enableFTS: true,
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission: englishLocale.ios.NSPhotoLibraryUsageDescription,
        cameraPermission: englishLocale.ios.NSCameraUsageDescription,
      },
    ],
    [
      'react-native-audio-api',
      {
        iosBackgroundMode: false,
        // Voice notes play only while the app is open, so no audio foreground
        // service (which would need a Play foreground-service declaration).
        androidForegroundService: false,
        iosMicrophonePermission: englishLocale.ios.NSMicrophoneUsageDescription,
        androidPermissions: [
          'android.permission.RECORD_AUDIO',
          'android.permission.MODIFY_AUDIO_SETTINGS',
        ],
      },
    ],
    'expo-font',
    'expo-web-browser',
    [
      'expo-secure-store',
      {
        configureAndroidBackup: true,
      },
    ],
    './plugins/withGoogleAuthorization',
    './plugins/withPurchaseLaunchMode',
    [
      './plugins/withAlternateAppIcons',
      IS_BETA ? BETA_ALTERNATE_APP_ICONS : ALTERNATE_APP_ICONS,
    ],
    'expo-sharing',
    'expo-status-bar',
    [
      'expo-localization',
      {
        supportedLocales: nativeLocales,
      },
    ],
    [
      'expo-notifications',
      {
        icon: './assets/icons/notification-icon.png',
        color: '#6A755A',
      },
    ],
    [
      'expo-local-authentication',
      {
        faceIDPermission: englishLocale.ios.NSFaceIDUsageDescription,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
    autolinkingModuleResolution: true,
    inlineModules: {
      watchedDirectories: ['src/inlineModules'],
    },
  },
  extra: {
    appVariant: IS_BETA ? 'beta' : 'production',
    androidStore,
    galaxyBillingMode,
    // fingerprint.config.js drops this key, so a new commit is not a native change.
    gitCommit: getGitCommit(),
    router: {},
    cloudSync: {
      google: GOOGLE_OAUTH,
    },
    eas: {
      projectId: '3cba8280-4616-4cf9-8309-62ce7d14da81',
    },
  },
  runtimeVersion: {
    policy: 'appVersion',
  },
  updates: {
    url: 'https://u.expo.dev/3cba8280-4616-4cf9-8309-62ce7d14da81',
    checkAutomatically: 'ON_LOAD',
    fallbackToCacheTimeout: 0,
  },
};

export default config;
