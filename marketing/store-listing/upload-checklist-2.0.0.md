# Tackbok 2.0.0 store upload checklist

Written 2026-12-03 for the 2.0.0 listing; every upload is done by hand. Folder
paths below are relative to `marketing/screenshots/output/2.0.0/`, the renderer's
git-ignored output (rebuild it with
[`render.mjs`](../screenshots/README.md)). The previews, header and YouTube video
are hand-made and are not in git; raw takes, full-resolution captures and the
one-off scripts are in `/Volumes/LocalDisk/proj/review-shots/store-2-0/`. The text
for every field is in [`store-text.md`](store-text.md).

Six caption languages are rendered (English approved by the owner on
2026-12-03). Only the titles are translated; the app content stays English.
Each language's files go to these store locales:

| Captions | App Store folders | Google Play folders        |
| -------- | ----------------- | -------------------------- |
| en       | `en-US`           | `en-US`                    |
| sv       | `sv`              | `sv-SE`                    |
| es       | `es-ES`, `es-MX`  | `es-ES`, `es-419`, `es-US` |
| it       | `it`              | `it-IT`                    |
| fr       | `fr-FR`, `fr-CA`  | `fr-FR`, `fr-CA`           |
| ru       | `ru`              | `ru-RU`                    |

If a locale isn't enabled on the listing yet, add it first or skip that folder.

## App Store Connect

App → 2.0.0 (Prepare for Submission) → en-US → Previews and Screenshots.
Drag files in name order (01 … 08). Each display size takes up to 10 screenshots
and 3 previews.

| Display     | Folder                       | Size        | Files |
| ----------- | ---------------------------- | ----------- | ----- |
| iPhone 6.3" | `app-store/en-US/iphone-6.3` | 1206 × 2622 | 8 PNG |
| iPad 13"    | `app-store/en-US/ipad-13`    | 2064 × 2752 | 8 PNG |

- [ ] iPhone 6.3": 8 screenshots, then previews `iphone-01-welcome.mp4` and
      `iphone-02-new-entry.mp4`, in that order. App Store Connect's main iPhone
      slot is now the medium display (6.1"/6.3"), and it scales this set for
      other iPhones.
- [ ] iPad 13": 8 screenshots and preview `ipad-01-welcome.mp4`.
- [ ] Set each preview's poster frame (the default is 0:05). Suggested frames:
      `iphone-01-welcome` about 12.9 s (the brush wipe from Dark to Denise; it
      lasts only about 0.2 s, so step frame by frame), `ipad-01-welcome` about
      14.5 s (Denise, the woman at the window), and `iphone-02-new-entry` about
      26 s (confetti over the 100-day dialog).
- [ ] Other localizations (sv, es-ES, es-MX, it, fr-FR, fr-CA): the same three
      sizes from their own folders. Leave their previews empty, so the App Store
      shows the en-US ones.

Previews (`app-store/en-US/previews/`). Each was checked with ffprobe against
Apple's spec: H.264 High at Level 4.0, constant 30 fps, about 11 Mbps CBR, and a
silent stereo AAC track (256 kbps, 48 kHz), because Apple requires an audio track.

| File                      | Size        | Length | Shows                                                                                      |
| ------------------------- | ----------- | ------ | ------------------------------------------------------------------------------------------ |
| `iphone-01-welcome.mp4`   | 886 × 1920  | 23.9 s | Thank-you show, the dial cycling Light, Dark, Denise and Giuseppe, then a flick to Kristen |
| `iphone-02-new-entry.mp4` | 886 × 1920  | 29.1 s | New entry: mood, typing (sped up), two photos, voice note, save, 100-day confetti          |
| `ipad-01-welcome.mp4`     | 1200 × 1600 | 28.8 s | Thank-you show, then the dial cycling through six themes                                   |

### Header (iOS 27 product page)

App → 2.0.0 → en-US → Product Page Information → Header and Search Results →
Header. Files are in `app-store/en-US/creative/`.

- [ ] Upload `header.mp4` (3840 × 1646, 21:9, 24 s at 30 fps, H.264 High,
      silent). It's the "Many moods" loop: Bea, Giuseppe, Kristen and Erika,
      joined by the welcome show's fan wipe. The Tackbok mark stays centred, and
      its two pages lift once per wipe. The last frame returns to Bea, so it
      loops without a seam.
- [ ] If App Store Connect's player stalls on `header.mp4`, use
      `header-1s-keyframes.mp4` instead: the same picture re-encoded with a
      keyframe every second (the original has one every 8.3 s).
- [ ] The poster is the first frame (Bea with the mark). `header.png` is that
      same frame as a still image (no alpha). Use it only if you'd rather have a
      still header, or if the video is rejected.
- [ ] Check the crop in App Store Connect's preview. iPhone shows only the
      middle, roughly 1700 × 1050 px. That's an estimate from Apple's template;
      the mark sits inside Apple's 1646 × 661 safe area, so it shows on every
      device.
- [ ] Search results: leave empty (owner, 2026-12-03). The App Store then shows
      the first screenshots, which show the real app. Don't add a Universal
      asset either: it would replace them and can't be a video.
- [ ] Other localizations: the header has no text, so use the same en-US files
      wherever App Store Connect asks per locale.

## Google Play Console

Grow → Store presence → Main store listing → Graphics (en-US).

| Slot              | Folder                         | Size        | Files |
| ----------------- | ------------------------------ | ----------- | ----- |
| Phone screenshots | `google-play/en-US/phone`      | 1080 × 1920 | 8 PNG |
| 7-inch tablet     | `google-play/en-US/tablet-7in` | 1600 × 2560 | 8 PNG |

- [ ] Phone and 7-inch tablet screenshots, in name order (Play allows 8 per slot).
      The 10-inch tablet slot is optional; leave it empty.
- [ ] Repeat for sv-SE, es-ES, es-419, es-US, it-IT, fr-FR and fr-CA (Translations →
      each language → Graphics). The video URL can stay the English one.
- [x] Video (2026-12-16): the 2.0 promo with music ("A Stroll Alone"), made in
      `/Volumes/LocalDisk/video-studio/videos/2026-12-10-tackbok-2-0-promo/` (the
      video-studio repo; media not in git), replaces the silent 44.8 s video. Both cuts are public on YouTube:
  - Portrait 9:16 (a Short), in Play's "Video" so the tile is tall like the
    screenshots: https://www.youtube.com/watch?v=yqcZss23SYY
  - Landscape 16:9: https://www.youtube.com/watch?v=8M4ENzyOPC0
- [ ] The feature graphic (1024 × 500) is not part of this set; the current one
      stays.
- [ ] Galaxy Store: reuse the Play phone screenshots. Use the landscape YouTube
      URL; Samsung doesn't document how a portrait video shows on its listings.

## Caption rules (both stores, every language)

Google Play's store listing guidance applies to both stores:

- No ranking words: Best, #1, Top, Award-winning.
- No comparisons, and no other apps' names or logos.
- Keep the text short.

Panel 8 says "No ads. Just your journal." with "Offline. Free. Private." under
the app name (owner, 2026-12-03, after the 1.x closing card). It keeps "No ads"
and "Free" because the current Play listing already shows them. Google's guidance says screenshot
text "should not indicate price and promotional information", so a Play reviewer
could object. If one does, change panel 8 to drop those words. Panel 7 names
Google Drive, but only as the backup destination.

## Design

Captions are titles only, in Figtree Bold (owner, 2026-12-03). Every store
uses the same frameless rounded cards with the status bar cropped off, so the
Android emulator's cramped status bar and the iPad status bar on the Play tablet
panels don't show. Tablet panels show the whole screen, top to bottom, under the
title. On the taller iPhone canvases the phone sits one gap under the title and
bleeds 5–12% off the edge. The YouTube video uses the same card and titles, and
its end card has the same tagline.

## Known caveats (owner call)

- The Play tablet panels use the iPad captures; with the status bar cropped,
  nothing iPad-specific shows.
- The YouTube video uses the iPhone recordings, so the Dynamic Island and iOS
  status bar are visible. There are no Android recordings, and the emulator is too
  slow to record smooth animation.
- `contact-sheets/` holds one overview image per target, for review only. Don't
  upload them.
