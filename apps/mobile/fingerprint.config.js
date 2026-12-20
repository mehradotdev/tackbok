// Used by .github/workflows/mobile-fingerprint.yml. Hash native module files, not
// just their package.json, so patches such as patches/react-native-skia@*.patch
// change the fingerprint. Runtime versions still use the appVersion policy.
const { SourceSkips } = require('expo/fingerprint');

/** @type {import('expo/fingerprint').Config} */
module.exports = {
  nativeModuleSourceType: 'files',
  // package.json scripts only drive dev tooling (lint, tests, OTA publishing), so
  // editing one is not a native change. Setting sourceSkips replaces the default
  // preset's skips, so keep its flag too.
  sourceSkips:
    SourceSkips.PackageJsonAndroidAndIosScriptsIfNotContainRun |
    SourceSkips.PackageJsonScriptsAll,
  // app.config.ts stamps extra.gitCommit on every evaluation. Drop only that key
  // from the hashed config: skipping all of `extra` (ExpoConfigExtraSection) would
  // also hide androidStore and appVariant. The other keys are already sorted, so
  // re-serialising them matches what the fingerprint would hash without the key.
  fileHookTransform: (source, chunk) => {
    if (source.type !== 'contents' || source.id !== 'expoConfig') return chunk;
    if (typeof chunk !== 'string') return chunk;
    const config = JSON.parse(chunk);
    if (!config.extra || !('gitCommit' in config.extra)) return chunk;
    delete config.extra.gitCommit;
    return JSON.stringify(config);
  },
  // Expo's inline modules (app.config.ts experiments.inlineModules) compile into
  // the native build but are not part of the default fingerprint.
  extraSources: [
    {
      type: 'dir',
      filePath: 'src/inlineModules',
      reasons: ['inlineModules'],
    },
    // The expo-notifications plugin turns this image into Android drawables at
    // prebuild, but the fingerprint hashes only its path in the config, not its pixels.
    {
      type: 'file',
      filePath: 'assets/icons/notification-icon.png',
      reasons: ['expoNotificationsIcon'],
    },
    // plugins/withAlternateAppIcons.js copies these into the native projects at
    // prebuild; the config never names them, so the fingerprint can't see them.
    {
      type: 'dir',
      filePath: 'assets/icons/alternate',
      reasons: ['alternateAppIcons'],
    },
  ],
};
