# Tackbok Mobile App

This is the mobile app for Tackbok ([tackbok.org](https://tackbok.org)), built with React Native, Expo, and styled with [Uniwind](https://docs.uniwind.dev/) (Tailwind CSS v4).

New contributors: start with [CONTRIBUTING.md](../../CONTRIBUTING.md) for minimal
setup, optional services, and the PR workflow. See [development checks](../../docs/development-checks.md)
for hooks and CI, and [localization](../../docs/localization.md) before changing
user-facing text. The release sections below are maintainer reference material.

## 🚀 Getting Started

### Prerequisites

- Node.js 24 (see the root `.node-version`)
- [Bun](https://bun.sh/) (This project uses Bun as its package manager)

### Installation

Install dependencies from the repository root using Bun, then enter this app:

```sh
bun install --frozen-lockfile
cd apps/mobile
```

### Running Locally

Start the development server:

```sh
bun run start
```

_(Or use `bun run ios` / `bun run android` to launch directly in a simulator/emulator)_

### App variants (Beta vs. Production)

Local development builds use a separate **beta** app identity so they install side by side with the store app:

|                                 | Production          | Beta (local dev, EAS `development`) |
| ------------------------------- | ------------------- | ----------------------------------- |
| Display name                    | Tackbok             | Tackbok (Beta)                      |
| Android package / iOS bundle ID | `dev.mehra.tackbok` | `dev.mehra.tackbok.beta`            |
| Deep-link scheme                | `tackbok`           | `tackbok-beta`                      |

The variant is selected by the `APP_VARIANT=beta` environment variable in [app.config.ts](app.config.ts). The `start`/`android`/`ios` scripts and the EAS `development` profile set it for you. Preview and production builds explicitly select `production` and keep the store identity — never change that.

**Important:** the display name and package/bundle ID are stamped into the native `android/`/`ios/` projects when _prebuild_ runs, not at `expo start` time. If you regenerate the native projects manually, always go through the script — a bare `npx expo prebuild` would bake the production identity into your local build:

```sh
bun run prebuild   # = APP_VARIANT=beta expo prebuild --clean
```

Run it after changing `app.config.ts`, config plugins, or native dependencies, then rebuild with `bun run android` / `bun run ios`.

The `APP_VARIANT=beta` prefix in these scripts works on Windows too: `bun run` executes scripts with Bun's cross-platform shell, which supports Unix-style env-var assignments natively — no `cross-env` needed. Just always run scripts through `bun run`, not `npm run`/`yarn`.

### Windows Android Setup

Windows needs a couple of extra setup steps for this Expo/React Native app.

1. Enable Windows Developer Mode.
   - Open **Settings > System > Advanced > For developers**.
   - Turn **Developer Mode** on.
   - This lets Expo create the symlinks it needs for inline native modules.

2. Install dependencies from the repository root with Bun's hoisted linker.

```powershell
cd D:\proj\tackbok
bun install
```

The root `bunfig.toml` must keep this setting:

```toml
[install]
linker = "hoisted"
```

React Native's Android native build tools can fail on Windows when packages resolve through long `.bun` paths. The hoisted linker keeps native package paths short and predictable.

3. Check the generated Expo inline-modules property after prebuild.

Regenerate native projects only via `bun run prebuild` (never bare `npx expo prebuild` — see the App variants section above; it would bake the production identity into your local build). Expo may regenerate `apps/mobile/android/gradle.properties` with this value:

```properties
expo.inlineModules.watchedDirectories=["src/inlineModules"]
```

On Windows, that can be passed to Node as invalid JSON because the quotes are stripped. After running `bun run prebuild`, make sure the line is escaped like this before running Android:

```properties
expo.inlineModules.watchedDirectories=[\\"src/inlineModules\\"]
```

4. Run Android from the mobile app:

```powershell
cd D:\proj\tackbok\apps\mobile
bun run android
```

If the build still fails while creating symlinks or writing native build files, try running the same command from an Administrator PowerShell window.

## Testing

Run both the Jest and Bun cloud-sync integration suites with `bun run test`.

Bun's module mocks are process-wide, so a suite that must mock modules other
suites use for real (such as the production media store) lives in
`scripts/backup-history-e2e/` and runs as a separate `bun test` (see
`test:integration`).

Run the mobile Jest suite with Bun:

```sh
bun run test:jest
```

For a focused slice while iterating on one helper or feature, prefer running a single file:

```sh
bun run test:jest src/lib/backupExport/utils.test.ts --runInBand
```

Testing conventions in this app:

- Keep test files colocated with the code they verify, using the existing `.test.ts` pattern.
- Use shared manual mocks in `apps/mobile/__mocks__` for reusable native-module mocks such as `react-native` and `expo-file-system`.
- Use inline `jest.mock(..., factory)` inside a test file only when that suite needs a narrower or custom module shape that should not affect other suites.
- When a test uses the shared manual mocks, call `jest.mock('react-native')` or `jest.mock('expo-file-system')` without an inline factory and configure the exposed mock state in the test.

## 📦 Building & Generating APKs

To build the app for production, you can use EAS Build:

```sh
bunx eas build -p android --profile production
```

### Publishing OTA updates

Each build listens on one EAS Update channel: store builds (App Store, Google
Play, GitHub APK) on `production`, Galaxy Store builds on `production-galaxy`, and
beta builds (`build:beta:*`, the `preview-beta` profile) on `preview-beta`. The
Google/iOS runtime version uses the `appVersion` policy; Galaxy builds use
`<version>-galaxy-production` (see Store-specific OTA updates below).
Development builds never apply updates automatically. Nothing publishes to
`preview-beta`: beta builds come from whatever branch is being tested, and an
update there would replace that code on every beta install.

Changing the runtime policy only affects new binaries. Ship a new production
build before publishing an `appVersion`-based update; existing fingerprint-based
builds remain on their original runtime and will not receive that update.

Before publishing, confirm that the change only affects JavaScript or assets.
Adding or updating native dependencies, changing config plugins, permissions, or
native app configuration, and upgrading Expo or React Native require a new EAS
build.

Publish from a clean, up-to-date `main`: `eas update` bundles the files on disk,
including uncommitted changes. To try the exact code first, install a beta built
from that commit (`bun run build:beta:android`), then publish to both stores with
the same message:

```sh
# App Store, Google Play and GitHub APK installs
bun run update:production -- --message "Fix the reminder time picker"
# Galaxy Store installs (always a separate publish)
bun run update:galaxy -- --message "Fix the reminder time picker"
```

The scripts pass `--auto`, so without `--message` expo.dev labels the update with
the last commit message.

Expo SDK 55 and later require `--environment` when publishing an update. This
selects the EAS environment whose variables are embedded in the JavaScript
bundle; variables under a build profile's `env` field are not automatically
loaded by `eas update`.

Run the update scripts from `apps/mobile` using `bun run`. They explicitly select
`APP_VARIANT` and `ANDROID_STORE` alongside the channel and EAS environment, so
updates match the intended binary:

| Script              | App / store                    | Channel             | EAS environment |
| ------------------- | ------------------------------ | ------------------- | --------------- |
| `update:production` | Production / Google or iOS     | `production`        | `production`    |
| `update:galaxy`     | Production / Samsung (Android) | `production-galaxy` | `production`    |

Keep these public SDK keys in the EAS dashboard with plain-text visibility:

| Variable                                 | Environments             |
| ---------------------------------------- | ------------------------ |
| `EXPO_PUBLIC_REVENUECAT_TEST_API_KEY`    | `development`, `preview` |
| `EXPO_PUBLIC_REVENUECAT_IOS_API_KEY`     | `preview`, `production`  |
| `EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY` | `preview`, `production`  |
| `EXPO_PUBLIC_REVENUECAT_GALAXY_API_KEY`  | `preview`, `production`  |

Local development reads the keys from gitignored `.env.local`. EAS builds and
updates read them from the selected dashboard environment. Keep `APP_VARIANT` and
`ANDROID_STORE` out of shared dashboard environments;
build profiles and update scripts select them explicitly.

PostHog's public project key and ingestion host are configured in
`src/lib/analytics/index.ts`; the `EXPO_PUBLIC_POSTHOG_*` variables are unused.
No repository workflow uses `POSTHOG_CLI_*`. Those dashboard entries can be removed
if no external workflow uses them; never commit a PostHog personal API key.

To undo a bad update, run `bunx eas update:rollback` and pick the channel; installs
go back to the previous update or to the code embedded in their build. Native
dependency or app-config changes require a new EAS build; only JavaScript and
asset changes can be delivered OTA.

#### Version and store-build cadence

- Do not increment the app `version` for routine JavaScript or asset-only OTA
  updates.
- Increment the app `version` whenever a native change requires a new production
  store binary or when intentionally starting a new OTA compatibility group. EAS
  can continue incrementing the iOS build number and Android version code
  independently.
- There is no required calendar cadence for a new store version. In addition to
  native changes, consider a maintenance store build every 3–6 months, or after a
  substantial set of stable OTA updates, so fresh and offline installs start from
  a reasonably current embedded bundle.
- Bump the app `version` for a maintenance store build when it should start a new
  OTA compatibility group. Without that bump, the build remains in the existing
  runtime group. Keep the previous release commit available and backport critical
  fixes while that version still has a meaningful install base.
- Keep backend changes compatible with the embedded bundle in supported store
  versions. A fresh or offline install can run that bundle before downloading its
  latest OTA update.
- For support diagnostics, Settings → App information → Version number shows the
  native app/build version and the git commit the running JavaScript came from:
  - A downloaded OTA update: `2.0.0 (18) · Dec 10, 2026 · 0a1b2c3`, with the
    update's creation date (in the app language) and the commit it was published
    from.
  - The store build's own code, including its embedded bundle after a rollback:
    `2.0.0 (18) · 0a1b2c3`, the commit the build was made from.

  The commit is the same on iOS, Android and Galaxy for the same code, so it can
  be searched on GitHub. A trailing `+` (`0a1b2c3+`) means the update or build was
  made with uncommitted changes in `apps/mobile` or the root `package.json`,
  `bun.lock`, `bunfig.toml` or `patches/`; publish from a clean `main` so this
  never appears in production. EAS builds (cloud and `--local`) show the commit
  EAS recorded for the build, without the `+`. `app.config.ts` computes the commit each
  time it runs (`extra.gitCommit`), and `fingerprint.config.js` leaves it out of
  the native fingerprint. Builds and updates made before this change show no
  commit. The **Check for updates** action is the authoritative way to
  confirm that the device has the latest compatible update.

### Creating a Universal APK from an AAB File

If you have an Android App Bundle (`.aab` file) generated by EAS or your local build and want to install it on a device directly, you can convert it to a Universal APK using `bundletool`.

**Prerequisites:**

- [bundletool](https://developer.android.com/studio/command-line/bundletool) installed (e.g., `brew install bundletool` on macOS)
- Your keystore `.jks` file and passwords.

**1. Generate the `.apks` archive:**

Run the `bundletool build-apks` command, passing in your keystore and passwords. The `--mode=universal` flag ensures it builds a single universal APK rather than a set of device-specific splits.

```bash
bundletool build-apks \
  --bundle=<your-app-bundle>.aab \
  --output=tackbok-universal.apks \
  --mode=universal \
  --ks=<path-to-keystore>.jks \
  --ks-pass=pass:<keystore-password> \
  --ks-key-alias=<key-alias> \
  --key-pass=pass:<key-password>
```

_(Note: Replace the placeholder `<...>` values with your actual filename and credentials)_

**2. Extract the Universal APK:**

The `tackbok-universal.apks` file generated in the previous step is a `.zip` file containing the `universal.apk`. You can extract it using either of these methods:

- **Terminal:** Run `unzip -p tackbok-universal.apks universal.apk > tackbok-universal.apk`
- **File Explorer (OS):** Rename the file extension from `.apks` to `.zip`, double-click to unzip it, and inside the extracted folder you will find `universal.apk` and `toc.pb`. The `universal.apk` is your final installable APK.

### Google Play and Samsung Galaxy Store

For the full release steps and when each store page can change, see
[Store releases](../../docs/store-releases.md).

#### Android release optimization

Android release builds enable R8 minification and resource shrinking through
`expo-build-properties` in `app.config.ts`. The local
`plugins/withAndroidReleaseOptimization.js` plugin selects
`proguard-android-optimize.txt` and enables AGP 8.12+ R8 optimized resource
shrinking (`android.r8.optimizedResourceShrinking=true`) during prebuild. Keep
these settings in Expo configuration; editing the ignored `android/` files does
not survive clean prebuilds. The plugin also raises Gradle Metaspace to 1 GiB to
avoid release lint/KSP class-metadata exhaustion observed with the SDK 57 patch
set.
Debug builds (including the EAS `development` profile) retain the normal
development behavior. The flags apply to the Android release build type, so
`preview` and Galaxy release builds are optimized too, not just the profile named
`production`.

`plugins/withOkHttpVersion.js` forces OkHttp 4.12.1 for every Gradle project.
React Native and Expo modules still request 4.9.2, which lacks the client-side
block for the compromised eMudhra intermediate CAs. Check the resolved version with
`./gradlew :app:dependencies --configuration releaseRuntimeClasspath` after prebuild,
and remove the plugin once React Native ships 4.12.1 or later.

Inter and JetBrains Mono imports in `src/lib/theme/fonts.ts` use individual weight
modules so Metro includes only the eight selected faces. Keep those imports off
the package-root barrels, which also register unused font assets. The six patched
title fonts remain unchanged.

Do not run `scripts/patch-font-metrics.py` on every build. Its generated title
fonts and license file are committed in `assets/fonts/`. Rerun it only when
updating those source fonts or changing the metric patches, then review and
commit the generated files. It does not patch Inter or JetBrains Mono.

To validate a release after changing optimization settings, run from `apps/mobile`:

```sh
# Optional: run the production build pipeline using this machine's Android SDK.
# Uses production credentials/environment without incrementing the remote versionCode.
bunx eas build --platform android --profile production-local --local

# Create the Google Play release AAB with the production EAS environment.
# Build locally: EAS's medium cloud workers run out of memory on Android release builds.
TMPDIR=/tmp/tackbok-build/ bunx eas build --platform android --profile production --local

# After reviewing the build, submit that exact file to the configured internal track.
bunx eas submit --platform android --profile production --path <file>.aab
```

`production-local` inherits production settings and overrides `autoIncrement` to
`false`. It reuses the current remote version code; cloud builds using
`production` still increment it. The profile controls incrementing, not the
`--local` flag: always select `production-local` for local validation. Reused
version codes are for testing, not repeated Play submissions.

Install the internal-track build and check cold launch, all fonts/themes, sheets
and keyboard, app lock, purchases/restore, M4A recording/playback/seek/waveforms,
database search, cloud sync/import/export and reminders. Debug-client tests do not
exercise R8. Check Play's new-release optimization results and device-specific
download size, and verify the release's R8 mapping is available for crash
deobfuscation. Promote only after release testing passes; do not rely on a
universal APK's size as the Play download size.

This requires a new native binary, not just an OTA update. Follow the app-version
runtime policy when preparing the next release. Android optimization applies to
Galaxy release builds too, so validate Samsung billing separately before shipping
that profile. The audio-artwork and edge-to-edge dependency warnings require
separate follow-up; these build settings do not guarantee they disappear.

#### Store profiles

`ANDROID_STORE=google` (the default) uses Google Play billing. `ANDROID_STORE=samsung`
uses Samsung IAP with the Galaxy RevenueCat public key. Both production builds use
`dev.mehra.tackbok`; these are store-specific distributions, not side-by-side apps.
The existing beta identity remains available for ordinary local development.

Run from `apps/mobile`:

```sh
# Google Play AAB (also retains the existing iOS production profile). Build it first
# and locally, like the Galaxy builds: it raises the version code they reuse.
TMPDIR=/tmp/tackbok-build/ bunx eas build --platform android --profile production --local

# Galaxy Store APK, production billing (including Galaxy Store beta submissions).
# Build locally: EAS's medium cloud workers run out of memory on Android release builds.
# arm64 only: Samsung turns an AAB into one universal APK, so ABIs can't be split there.
TMPDIR=/tmp/tackbok-build/ bunx eas build --platform android --profile production-galaxy --local
# Second binary for Galaxy phones that run 32-bit Android (same version code;
# upload both and Samsung gives each phone the one it supports).
TMPDIR=/tmp/tackbok-build/ bunx eas build --platform android --profile production-galaxy-32bit --local
```

### GitHub release APK

Each GitHub release attaches an arm64-only APK for sideloading. It uses Google
Play billing and the production OTA channel, like the Play build, and the same
signing key (Play App Signing uses the EAS key), so it installs over and updates
a Play or GitHub install. Always build it on this machine: EAS's medium cloud
workers run out of memory on the Android release build.

```sh
mkdir -p /tmp/tackbok-build
TMPDIR=/tmp/tackbok-build/ bunx eas build --platform android --profile production-apk --local
unzip -l build-*.apk | grep 'lib/' | awk '{print $4}' | cut -d/ -f2 | sort -u  # expect only arm64-v8a
```

`production-apk` doesn't increment the version code: it reuses the one from the
latest Play build. Rename the file to `tackbok-v<version>-arm64.apk` before
attaching it to the release.

Upload the Galaxy production APK through Samsung Seller Portal. Samsung billing
always runs in production mode; there is no Samsung test-billing build.

Set `EXPO_PUBLIC_REVENUECAT_GALAXY_API_KEY` in the EAS `production` environment
before building or publishing Samsung OTA updates. The Galaxy build profiles and
`update:galaxy` use that environment. This is a public SDK key, not a server
secret. Local development reads the same key from `.env.local`.

Samsung's native billing add-on is autolinked only when `ANDROID_STORE=samsung`.
Rebuild after switching stores; changing JavaScript alone cannot add this module.
For a local Samsung build, use the production package ID consistently:

```sh
APP_VARIANT=production ANDROID_STORE=samsung bunx expo prebuild --platform android
APP_VARIANT=production ANDROID_STORE=samsung bunx expo run:android
```

Do not use the ordinary `start`/`android` scripts for that session: they select the
beta package. Use `APP_VARIANT=production ANDROID_STORE=samsung bunx expo start`
when restarting Metro. These commands explicitly override any inherited beta variant.

#### Samsung products

Create and activate consumable products in Samsung Seller Portal, connect the
Galaxy app in RevenueCat, and attach its products to the existing `support`
offering packages. The current catalog expects these exact product IDs:

| RevenueCat package | Samsung product ID                       |
| ------------------ | ---------------------------------------- |
| `thanks_small`     | `dev.mehra.tackbok.support.small.v2`     |
| `thanks_heartfelt` | `dev.mehra.tackbok.support.heartfelt.v2` |
| `thanks_big`       | `dev.mehra.tackbok.support.big.v2`       |
| `thanks_deepest`   | `dev.mehra.tackbok.support.deepest`      |

#### Store-specific OTA updates

Google keeps its existing channels and app-version runtime. Samsung uses
`production-galaxy` and a runtime of `<version>-galaxy-production`. Never promote
Google update groups to Samsung channels: Galaxy bundles are built with
`ANDROID_STORE=samsung` (Samsung billing, Galaxy store links and update checks).
Publish Samsung updates explicitly:

```sh
bun run update:galaxy
```

Keep `ANDROID_STORE` out of shared EAS environments; select it using the build
profile or the update scripts above. A native dependency
change requires a fresh binary and a new app version before publishing OTA updates.

References: [RevenueCat Galaxy installation](https://www.revenuecat.com/docs/getting-started/installation/reactnative),
[Galaxy product setup](https://www.revenuecat.com/docs/getting-started/entitlements/galaxy-products).

## PostHog analytics

Analytics is opt-in and initialized only after settings hydration and consent.
The typed event catalog is `src/lib/analytics/events.ts`; the wrapper in
`src/lib/analytics/index.ts` adds shared context and is the only production code
that loads the SDK. Automatic touch capture, replay, remote configuration,
feature flags, surveys, and exception capture remain disabled.

Screen navigation emits PostHog's standard `$screen` event with `$screen_name`.
Other events also receive the current allowlisted screen name, when known. No
raw route paths, note IDs, dates from route parameters, or journal content are
sent. Pending events retain their original screen context and timestamps.

Every new event includes:

| Property                   | Values / purpose                                                   |
| -------------------------- | ------------------------------------------------------------------ |
| `analytics_schema_version` | `2`; use this filter to exclude legacy events                      |
| `app_variant`              | `beta` or `production`                                             |
| `app_store`                | `apple`, `google`, `samsung`, or `unknown`                         |
| `is_development`           | True for Metro development, beta variants, or Samsung TEST billing |

Preview builds intentionally use the production app identity and are not
separately identified by these properties. Filter your own anonymous distinct ID
when testing a production/preview build.

`app_opened.reason` distinguishes `cold_start`, `consent_enabled`, and
`foreground` (background-to-active transitions, not transient inactive states).
Onboarding events are buffered only in RAM before consent, transmitted only on
acceptance, and discarded on decline. Onboarding funnels therefore describe
consenting installations, not all installs or the overall consent acceptance rate.
Turning analytics off immediately blocks capture, clears pending events, and
invalidates asynchronous work from that consent period.

For a fresh reporting baseline, filter insights by `analytics_schema_version = 2`
and `is_development = false`. Older installed binaries can still send legacy
events until updated, even if historical data is deleted. Build screen trends
from `$screen`, broken down by `$screen_name`; use `entry_created` for journaling
activity and retention. Separate cloud-sync operational events from user activity
metrics, since background sync is not evidence of a person using the app.

Validate locally with `bun run test:jest src/lib/analytics --runInBand --no-watchman`
and `bun run typecheck`. After deploying, opt in on a test device, visit Home,
Settings, and an entry, then inspect the events in PostHog for screen names and
shared properties. Confirm that switching analytics off stops new events.
