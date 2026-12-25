# Store releases (maintainers)

How a new version and its store page reach Google Play, the App Store and the
Galaxy Store. Only the maintainer decides when something is sent to a store.

## When a store page can change

| Store        | When the page changes                                                                                        | What that means for us                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| App Store    | Name, subtitle, description, keywords and screenshots change with a new version. Promotional text: any time. | Fill in the page while the version is in "Prepare for Submission".           |
| Google Play  | Any time, separately from app releases.                                                                      | **Update the page with the production release, not with a beta.**            |
| Galaxy Store | We change it in the same Seller Portal update as the new APKs.                                               | We haven't checked whether the page can be updated without uploading an APK. |

Google Play has one main store page for everyone. Changing it during a beta shows
features to people whose public version doesn't have them yet. (This happened
with 2.0.1: the page went out with the open beta.)

## Order of a release

1. Bump `version` in `apps/mobile/package.json` and merge it. After that, don't
   publish an OTA update from `main` until the new version is in the stores.
2. Update the text in [`store-text.md`](../marketing/store-listing/store-text.md)
   and [`play-release-notes.txt`](../marketing/store-listing/play-release-notes.txt),
   and [render the screenshots](../marketing/screenshots/README.md). Copy the
   latest `upload-checklist-*.md` in `marketing/store-listing/` for the new version.
3. Build. The iOS build runs in the cloud. Android builds run on the
   maintainer's Mac, one at a time: `production` first, because it raises the
   version code that the Galaxy and GitHub builds reuse. See
   [store profiles](../apps/mobile/README.md#store-profiles).
4. Send the version to each store, as below.
5. Draft the GitHub release following [release-notes.md](release-notes.md), with
   the tag on the commit the builds were made from. Publish it once the stores
   are live.
6. As each store goes live, update `app-version.json` for that store. See
   [After a store approves a release](../CONTRIBUTING.md#after-a-store-approves-a-release-maintainers).

## App Store

1. Upload the build, then test it in TestFlight.
2. In App Store Connect, fill in the new version using the upload checklist. Leave
   the emoji out of What's New.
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

There is no command for this one. In Samsung Seller Portal, upload both Galaxy
APKs (arm64 and 32-bit) in one update, and change the page in that same update.
It uses the Google Play phone screenshots. A Russian page is required to sell in
Russia.
