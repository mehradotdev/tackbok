# Tackbok Mobile App

The Tackbok app ([tackbok.org](https://tackbok.org)), built with React Native, Expo and
[Uniwind](https://docs.uniwind.dev/) (Tailwind CSS v4).

New contributors: start with [CONTRIBUTING.md](../../CONTRIBUTING.md) for setup,
optional services and the PR workflow. See also [development checks](../../docs/development-checks.md)
for hooks and CI, and [localization](../../docs/localization.md) before changing text
in the app. The sections on updates and builds below are for maintainers.

## Running the app

Install from the repository root, then start the app from here:

```sh
bun install --frozen-lockfile
cd apps/mobile
bun run android   # or: bun run ios
bun run start     # Metro only, once the app is installed
```

Always use `bun run`, not `npm run` or `yarn`: the scripts set environment variables
in a way that only Bun's shell runs on Windows too.

### Beta and production

Local builds have their own **beta** identity, so they install next to the store app:

|                                 | Production          | Beta (local dev, EAS `development`) |
| ------------------------------- | ------------------- | ----------------------------------- |
| Display name                    | Tackbok             | Tackbok (Beta)                      |
| Android package / iOS bundle ID | `dev.mehra.tackbok` | `dev.mehra.tackbok.beta`            |
| Deep-link scheme                | `tackbok`           | `tackbok-beta`                      |

`APP_VARIANT=beta` selects it in [app.config.ts](app.config.ts). The `start`, `android`
and `ios` scripts and the EAS `development` profile set it for you. Preview and
production builds use `production` and keep the store identity; never change that.

On iOS, Expo may warn that `CFBundleURLTypes` overrides `scheme`. Leave both: the list
in `app.config.ts` holds the deep-link scheme and the one Google sign-in returns to.

The name and ID are written into `android/` and `ios/` by _prebuild_, not by
`expo start`. So never run a bare `expo prebuild`: it would put the production identity
into your local build. After changing `app.config.ts`, a config plugin or a native
dependency, run this and then rebuild:

```sh
bun run prebuild   # = APP_VARIANT=beta expo prebuild --clean
```

### Windows

1. Turn on **Developer Mode** in **Settings > System > Advanced > For developers**, so
   Expo can create the symlinks it needs for inline native modules.
2. Keep `linker = "hoisted"` in the root `bunfig.toml`. React Native's Android build can
   fail on Windows when packages resolve through long `.bun` paths.
3. After every `bun run prebuild`, check this line in `android/gradle.properties`:

   ```properties
   expo.inlineModules.watchedDirectories=["src/inlineModules"]
   ```

   Windows strips the quotes, which makes it invalid JSON, so escape them:

   ```properties
   expo.inlineModules.watchedDirectories=[\\"src/inlineModules\\"]
   ```

If the build still fails on symlinks or writing native files, run it from an
Administrator PowerShell window.

## Testing

`bun run test` runs everything: the Jest suite (`test:jest`), then the Bun integration
tests for cloud sync, the database and backup history (`test:integration`). For a single
file:

```sh
bun run test:jest src/lib/backupExport/utils.test.ts --runInBand
```

- Keep test files next to the code they check, named `.test.ts`.
- Shared mocks for native modules such as `react-native` and `expo-file-system` are in
  `__mocks__/`. Call `jest.mock('react-native')` without a factory and set up the
  mock's state in the test.
- Use an inline `jest.mock(..., factory)` only when one suite needs a different shape.
- Bun's module mocks apply to the whole process, and some suites mock modules that
  others use for real. `test:integration` relies on `--parallel=4`, which isolates
  every file as well as running four at a time.

## Publishing OTA updates

To build a version and send it to the stores, follow
[Store releases](../../docs/store-releases.md). An over-the-air (OTA) update can only
change JavaScript and assets. Native dependencies, config plugins, permissions, native
app configuration and Expo or React Native upgrades need a new store build.

| Installs                           | Channel             | Runtime version               | Publish with                |
| ---------------------------------- | ------------------- | ----------------------------- | --------------------------- |
| App Store, Google Play, GitHub APK | `production`        | the app version               | `bun run update:production` |
| Galaxy Store                       | `production-galaxy` | `<version>-galaxy-production` | `bun run update:galaxy`     |
| Beta builds (`build:beta:*`)       | `preview-beta`      | the app version               | nothing, ever               |

- **Publish from a clean, up-to-date `main`.** `eas update` bundles the files on disk,
  uncommitted changes included. To try the exact code first, install a beta built from
  that commit (`bun run build:beta:android`).
- **Publish to both stores**, from `apps/mobile`, with the same message:

  ```sh
  bun run update:production -- --message "Fix the reminder time picker"
  bun run update:galaxy -- --message "Fix the reminder time picker"
  ```

  Without `--message`, the update gets the last commit message.

- **Never promote a Google update to the Galaxy channel.** Galaxy bundles are built with
  `ANDROID_STORE=samsung`: Samsung billing, Galaxy store links and update checks.
- **Never publish to `preview-beta`.** Beta builds come from whatever branch is being
  tested, and an update would replace that code on every beta install.
- Development builds never apply updates on their own.

To undo a bad update, run `bunx eas update:rollback` and pick the channel. Installs go
back to the previous update or to the code in their build.

### Environment variables

The update scripts set the app variant, store, channel and EAS environment, so an
update matches the builds that receive it. `--environment` picks the EAS environment
whose variables go into the update; `eas update` does not load the variables under a
build profile's `env`. Keep `APP_VARIANT` and `ANDROID_STORE` out of the shared EAS
environments; build profiles and scripts set them.

These RevenueCat keys are public SDK keys. Keep them in the EAS dashboard as plain text:

| Variable                                 | Environments             |
| ---------------------------------------- | ------------------------ |
| `EXPO_PUBLIC_REVENUECAT_TEST_API_KEY`    | `development`, `preview` |
| `EXPO_PUBLIC_REVENUECAT_IOS_API_KEY`     | `preview`, `production`  |
| `EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY` | `preview`, `production`  |
| `EXPO_PUBLIC_REVENUECAT_GALAXY_API_KEY`  | `preview`, `production`  |

Local development reads them from the git-ignored `.env.local`.

PostHog's public project key and host are in `src/lib/analytics/index.ts`. The
`EXPO_PUBLIC_POSTHOG_*` and `POSTHOG_CLI_*` variables are unused. Never commit a
PostHog personal API key.

### When to raise the version

- Not for an OTA update.
- Always when a native change needs a new store build, or to start a new group of
  installs that get updates separately. EAS raises build numbers and version codes on
  its own.
- There is no fixed schedule. Consider a maintenance build every 3–6 months, or after
  many OTA updates, so new and offline installs start from recent code. Without a new
  version, that build keeps receiving the existing version's updates.
- Keep the previous release commit, and bring critical fixes to it while many people
  still use that version.
- Keep backend changes compatible with the code inside supported store builds: a new or
  offline install runs that code before it downloads an update.

### Which code is a phone running?

Settings → App information → Version number shows the app version, the build and the git
commit of the running JavaScript:

- `2.0.0 (18) · Dec 10, 2026 · 0a1b2c3`: an OTA update, with its date.
- `2.0.0 (18) · 0a1b2c3`: the store build's own code, also after a rollback.

The same code shows the same commit on iOS, Android and Galaxy. A trailing `+` means it
was made with uncommitted changes in `apps/mobile` or the root `package.json`,
`bun.lock`, `bunfig.toml` or `patches/`. EAS builds never show the `+`, and builds from
before this feature show no commit. `app.config.ts` computes the commit
(`extra.gitCommit`), and `fingerprint.config.js` keeps it out of the native fingerprint.

To confirm that a phone has the newest update, use **Check for updates**.

## Android release builds

### Optimization

Release builds of every profile, Galaxy included, use R8 and resource shrinking; debug
builds do not. The settings are in `expo-build-properties` in `app.config.ts` and in
`plugins/withAndroidReleaseOptimization.js`, which also raises Gradle's Metaspace to
1 GiB because release builds ran out of it. Change them there: edits to the generated
`android/` folder are lost at the next prebuild.

- `plugins/withOkHttpVersion.js` forces OkHttp 4.12.1. React Native and Expo still ask
  for 4.9.2, which does not block the compromised eMudhra intermediate CAs. Check the
  result after prebuild with
  `./gradlew :app:dependencies --configuration releaseRuntimeClasspath`, and remove the
  plugin once React Native ships 4.12.1 or later.
- Import Inter and JetBrains Mono one weight at a time in `src/lib/theme/fonts.ts`. The
  package roots would add font files we do not use.
- Do not set `disableFFmpeg` on `react-native-audio-api`. We record M4A, and without
  FFmpeg it can only record WAV.
- Do not remove a library's R8 keep rules or pin another R8 version just to raise Play
  Console's obfuscation percentage.
- Play Console may warn about large notification artwork and deprecated status or
  navigation bar colours. Those calls are inside `react-native-audio-api` and React
  Native, not in our code.

After changing any of this, build locally without raising the version code:

```sh
bunx eas build --platform android --profile production-local --local
```

`production-local` uses production settings and credentials with the current version
code, so its files are for testing, not for Play. The profile is what keeps the version
code, not `--local`.

Then test the internal-track build, since debug builds do not run R8: cold launch, all
fonts and themes, sheets and keyboard, app lock, purchases and restore, M4A recording,
playback, seeking and waveforms, search, cloud sync, import and export, and reminders.
Test Samsung billing on a Galaxy build. In Play Console, check the optimization results,
the download size for real devices (not a universal APK's size) and that the R8 mapping
is there for crash reports. These changes need a store build; an OTA update cannot
deliver them.

### Galaxy Store and Samsung billing

`ANDROID_STORE=google` (the default) uses Google Play billing and `ANDROID_STORE=samsung`
Samsung's, with the Galaxy RevenueCat key. Both use the package `dev.mehra.tackbok`, so
they cannot be installed side by side. Samsung billing always runs in production mode;
there is no test build for it. The build commands are in
[Store releases](../../docs/store-releases.md#build).

The Samsung billing module is linked only when `ANDROID_STORE=samsung`, so switching
stores needs a rebuild. For a local Samsung build, do not use the `start` and `android`
scripts, which select the beta app:

```sh
APP_VARIANT=production ANDROID_STORE=samsung bunx expo prebuild --platform android
APP_VARIANT=production ANDROID_STORE=samsung bunx expo run:android
APP_VARIANT=production ANDROID_STORE=samsung bunx expo start   # to restart Metro
```

In Samsung Seller Portal, create and activate consumable products with exactly these
IDs. In RevenueCat, connect the Galaxy app and attach them to the packages of the
`support` offering:

| RevenueCat package | Samsung product ID                       |
| ------------------ | ---------------------------------------- |
| `thanks_small`     | `dev.mehra.tackbok.support.small.v2`     |
| `thanks_heartfelt` | `dev.mehra.tackbok.support.heartfelt.v2` |
| `thanks_big`       | `dev.mehra.tackbok.support.big.v2`       |
| `thanks_deepest`   | `dev.mehra.tackbok.support.deepest`      |

RevenueCat's guides: [Galaxy installation](https://www.revenuecat.com/docs/getting-started/installation/reactnative)
and [Galaxy products](https://www.revenuecat.com/docs/getting-started/entitlements/galaxy-products).

### Installing an AAB on a phone

Turn the `.aab` into one APK with
[bundletool](https://developer.android.com/studio/command-line/bundletool)
(`brew install bundletool`) and the signing keystore:

```sh
bundletool build-apks --mode=universal \
  --bundle=<your-app-bundle>.aab --output=tackbok-universal.apks \
  --ks=<path-to-keystore>.jks --ks-key-alias=<key-alias> \
  --ks-pass=pass:<keystore-password> --key-pass=pass:<key-password>
unzip -p tackbok-universal.apks universal.apk > tackbok-universal.apk
```

## PostHog analytics

Analytics is opt-in and initialized only after settings hydration and consent.
The typed event catalog is `src/lib/analytics/events.ts`; the wrapper in
`src/lib/analytics/index.ts` adds shared context and is the only production code
that loads the SDK. Automatic touch capture, replay, feature flags, surveys, and
exception capture remain disabled. After consent the SDK still downloads the
project's settings from PostHog; it has no working option to turn that off.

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
