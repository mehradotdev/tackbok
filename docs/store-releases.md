# Store releases (maintainers)

The one guide for building a new version and sending it, with its store page, to
Google Play, the App Store, the Galaxy Store and GitHub. Only the maintainer decides
when something is sent to a store. JavaScript-only fixes can go out as an
[OTA update](../apps/mobile/README.md#publishing-ota-updates) instead.

## When a store page can change

| Store        | When the page changes                                                                                        | What that means for us                                             |
| ------------ | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| App Store    | Name, subtitle, description, keywords and screenshots change with a new version. Promotional text: any time. | Fill in the page while the version is in "Prepare for Submission". |
| Google Play  | Any time, separately from app releases.                                                                      | **Update the page with the production release, not with a beta.**  |
| Galaxy Store | Any time, by hand or copied from Google Play with the sync setting in Seller Portal.                         | Let it copy Google Play, after the Google Play page is right.      |

Google Play has one main store page for everyone. Changing it during a beta shows
features to people whose public version doesn't have them yet. (This happened
with 2.0.1: the page went out with the open beta.)

## Order of a release

1. [Update the packages](#update-the-packages-first), before anything else.
2. Bump `version` in `apps/mobile/package.json` and merge it. After that, don't
   publish an OTA update from `main` until the new version is in the stores.
3. Update the text in [`store-text.md`](../marketing/store-listing/store-text.md)
   and [`play-release-notes.txt`](../marketing/store-listing/play-release-notes.txt),
   and [render the screenshots](../marketing/screenshots/README.md) into
   `marketing/screenshots/output/<version>/`.
4. [Build](#build) the iOS app and the four Android files.
5. Send the version to each store, as below.
6. Draft the [GitHub release](#github-release). Publish it once the stores are live.
7. As each store goes live, [turn on the update prompt](#after-a-store-goes-live) for it.

## Update the packages first

Packages with native code reach people only through a store build, so a missed
update waits for the next one. Check them about a week before you build, so
there is time to test:

```sh
bun outdated --filter '*'                          # from the repository root
bun audit
cd apps/mobile && bunx expo install --check </dev/null  # versions Expo tested with this SDK
```

- [ ] **Expo and native packages:** take the versions `expo install --check` lists,
      then the minor and patch updates of the other native packages. Read their
      changelogs, build the beta, and test it on an iPhone and an Android phone.
- [ ] **JavaScript-only packages:** update them too. They can also go out in an OTA
      update, if the native fingerprint stays the same.
- [ ] **Major versions, and a new Expo SDK:** decide on each one. Do it in its own PR
      early in the cycle, or write down why it waits.
- [ ] **Skia:** redo or drop [our patch](../patches/README.md) with every new version.
- [ ] Nothing important is left in `bun audit` for code that ships in the app.

## Build

Run from `apps/mobile`, on a clean `main`. iOS builds run in the cloud:

```sh
bunx eas build --platform ios --profile production
```

Android builds always run on the maintainer's Mac, because EAS's medium cloud
workers run out of memory on them. Run them one at a time, in this order:
`production` raises the version code, and the other three reuse it.

```sh
mkdir -p /tmp/tackbok-build && export TMPDIR=/tmp/tackbok-build/
bunx eas build --platform android --profile production --local --output ~/Downloads/tackbok-v<version>-play.aab
bunx eas build --platform android --profile production-galaxy --local --output ~/Downloads/tackbok-v<version>-galaxy-arm64.apk
bunx eas build --platform android --profile production-galaxy-32bit --local --output ~/Downloads/tackbok-v<version>-galaxy-32bit.apk
bunx eas build --platform android --profile production-apk --local --output ~/Downloads/tackbok-v<version>-arm64.apk
```

| Profile                   | For            | Contains                                                        |
| ------------------------- | -------------- | --------------------------------------------------------------- |
| `production`              | Google Play    | All four ABIs; Google Play sends each phone only what it needs  |
| `production-galaxy`       | Galaxy Store   | arm64 only: Samsung turns an AAB into one universal APK         |
| `production-galaxy-32bit` | Galaxy Store   | `armeabi-v7a`, for Galaxy phones that run 32-bit Android        |
| `production-apk`          | GitHub release | arm64 only, with Google Play billing and the production channel |

All four use the same signing key, and Play App Signing uses it too, so the GitHub APK
installs over a Google Play install. Check that every file has the same version and
version code:

```sh
"$ANDROID_HOME"/build-tools/<build-tools version>/aapt2 dump badging <file>.apk | grep -E '^package|native-code'
bundletool dump manifest --bundle <file>.aab --xpath /manifest/@android:versionCode
```

## Store page files

Everything for the page is in `marketing/screenshots/output/<version>/` (git-ignored)
and `store-text.md`, which also says which language goes to which store locale.

| Store and slot             | Folder                            | Files            |
| -------------------------- | --------------------------------- | ---------------- |
| App Store, iPhone 6.3"     | `app-store/<locale>/iphone-6.3`   | 8, in name order |
| App Store, iPad 13"        | `app-store/<locale>/ipad-13`      | 8, in name order |
| Google Play, phone         | `google-play/<locale>/phone`      | 8, in name order |
| Google Play, 7-inch tablet | `google-play/<locale>/tablet-7in` | 8, in name order |

Leave Google Play's 10-inch tablet slot empty. `contact-sheets/` is for review only;
don't upload it. Rules for captions, previews, the App Store header and the Google
Play video are in the [screenshots README](../marketing/screenshots/README.md#store-media-rules).

## App Store

1. Upload the build with `bunx eas submit --platform ios`, then test it in TestFlight.
2. In App Store Connect, open the new version ("Prepare for Submission"). For each
   language:
   - [ ] iPhone 6.3" and iPad 13" screenshots.
   - [ ] Promotional text, description and keywords.
   - [ ] What's New, without the emoji.
   - [ ] App name and subtitle, under App Information.
   - [ ] For a new language, the same support and marketing URLs as en-US. Leave its
         previews empty, so the App Store shows the en-US ones.
3. If a field shows an error that makes no sense, reload the page and save again.
   For 2.0.1, "the app name you entered is already being used" went away that way.
4. Submit for review.

## Google Play

Google accepts each version code only once. Upload the file to internal testing,
then promote that same release; don't upload it again.

**1. Upload to internal testing**, from `apps/mobile`:

```sh
bunx eas submit --platform android --profile production --path <file>.aab
```

**2. Promote with [Fastlane](https://docs.fastlane.tools/actions/upload_to_play_store/).**
It needs a service account key with access to Play Console. Keep the key outside
the repository. Fastlane reads one folder per Play language:

```text
metadata/<language>/title.txt
metadata/<language>/short_description.txt
metadata/<language>/full_description.txt
metadata/<language>/changelogs/<version code>.txt
metadata/<language>/images/phoneScreenshots/*.png
metadata/<language>/images/sevenInchScreenshots/*.png
```

Set the options both steps share:

```sh
play=(--json_key <key>.json --package_name dev.mehra.tackbok
  --version_code <code> --metadata_path <metadata>
  --skip_upload_apk true --skip_upload_aab true --sync_image_upload true
  --rescue_changes_not_sent_for_review false)
```

Internal testing to open beta, with release notes only:

```sh
fastlane supply "${play[@]}" --track internal --track_promote_to beta \
  --skip_upload_metadata true --skip_upload_images true \
  --skip_upload_screenshots true --validate_only true
```

Open beta to production, with the store page:

```sh
fastlane supply "${play[@]}" --track beta --track_promote_to production \
  --validate_only true
```

- `--validate_only true` is a test run: Google checks everything and nothing
  changes. Run it first, then again with `false` to send it.
- Always include all eight screenshots of each type. Fastlane replaces the whole
  set, and shows them in file name order.
- Keep `--rescue_changes_not_sent_for_review false`. Otherwise Fastlane can retry a
  rejected request with different review settings.

**3. Check Publishing overview** in Play Console. Fastlane can't show whether the
changes are in review or still waiting to be sent. Avoid sending more changes
during a review: Google says that can move the app to the back of the queue.

## Galaxy Store

In Samsung Seller Portal, by hand; there is no command for this one.

1. Upload both Galaxy APKs (arm64 and 32-bit) in the same update. Samsung gives each
   phone the one it supports.
2. For the store page, use the setting that syncs the store listing from Google Play.
   Sync only once the Google Play page is right for the public version.
3. Check that the Russian page is there: Samsung requires one to sell in Russia.
4. Paste What's New, with the emoji.

If you fill in the page by hand instead, use the Google Play phone screenshots and
the landscape YouTube video.

## GitHub release

1. Draft the release following [release-notes.md](release-notes.md), with the tag on
   the commit the builds were made from.
2. Attach `tackbok-v<version>-arm64.apk` and put its SHA-256 in the notes.
3. Publish it once the stores are live. That also deploys the website, which adds the
   release to `/changelog`.

## After a store goes live

The app offers a store update when `apps/website/public/app-version.json` lists a
newer version than the one installed. Update it only once a release is **live**
in that store, one store at a time, because reviews finish at different times:

1. Set `latest` under `ios`, `android` or `galaxy` to the live version. Use
   strict `MAJOR.MINOR.PATCH` (for example `2.0.1`), the same as `version` in
   `apps/mobile/package.json`.
2. Raise `minimumSupported` only when older versions must update, and never
   above `latest`. Below it, "Not now" no longer keeps the prompt away.
3. Leave `schema` and `storeUrl` alone. The app ignores a link that isn't
   Tackbok's own page in that store.
4. Run `bun run test:jest src/lib/storeUpdate.test.ts` from `apps/mobile` (CI
   runs it too when the file changes), merge, and deploy the website. Apps check at most once a day, so the
   prompt reaches people within a day.

Never set `latest` above what the store serves: people would be sent to a store
page with no update. Beta builds never show the prompt. To try it on a
development build, serve a copy of the file with a higher version and start
Metro with `EXPO_PUBLIC_APP_VERSION_URL=<its URL>`.
