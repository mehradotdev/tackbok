# Store screenshots

An eight-panel design with a bold title over the app's screens, exported for
the App Store and Google Play. Every preset shows the screens as frameless
rounded cards with the status bar cropped off (`frame: 'card'` in `presets.mjs`;
`'device'` draws a plain phone or tablet frame instead, and the crop heights are
`statusBar` in `render.mjs`). Only the captions are translated: the
app content stays English. The panels use the raw app captures in
[`apps/website/src/assets/screenshots/`](../../apps/website/src/assets/screenshots/README.md),
the same folder the website uses. iPhone panels use the iOS captures, Play phone
panels the Android captures, and every tablet set the iPad captures.

## Render

From the repository root, with dependencies installed using Bun:

```sh
# Render every caption language and target into output/
bun marketing/screenshots/render.mjs

# One language and/or target, written to another folder
bun marketing/screenshots/render.mjs --locale=en --target=play-phone --out=/path/to/2.0.0

# Validate all inputs, captions and layouts without writing exports
bun marketing/screenshots/render.mjs --check

# Run the renderer's checks in a temporary folder
bun marketing/screenshots/verify.mjs
```

| Target        | Size                | Store folders                     |
| ------------- | ------------------- | --------------------------------- |
| `iphone-63`   | 1206×2622 (6.3")    | `app-store/<locale>/iphone-6.3`   |
| `ipad-13`     | 2064×2752 (13")     | `app-store/<locale>/ipad-13`      |
| `play-phone`  | 1080×1920           | `google-play/<locale>/phone`      |
| `play-tablet` | 1600×2560, portrait | `google-play/<locale>/tablet-7in` |

Each folder gets numbered PNGs named with their locale and folder
(`01-journal-en-US-iphone-6.3.png` …) in display order, ready to
drag into App Store Connect or Play Console, and `contact-sheets/` gets one
overview per language and target for review. Exports have no alpha channel. A
caption language can fill several store locales (Spanish goes to es-ES and es-MX
on the App Store, es-ES, es-419 and es-US on Play; Portuguese goes to pt-BR and
pt-PT on both); `storeLocales` in `presets.mjs` lists them.
These commands create files locally; they never upload or publish anything.

Keep each release in its own folder: render with
`--out=marketing/screenshots/output/<version>` (for example `output/2.0.0/`) and
add the preview videos there. `output/` is ignored by Git, so it exists only in
that checkout: it is not backed up, and `git clean -fdx` deletes it. Copy anything
you need to keep elsewhere. The store text and release notes are in git, in
[`marketing/store-listing/`](../store-listing/). How to upload everything is in
[Store releases](../../docs/store-releases.md).

The tablet sets are portrait: Xcode 27 simulators can't be rotated from a script.
`capture()` only accepts portrait sources.

## Layouts and captions

`panels.json` sets each panel's order, background (`paper`, `rose`, `ink`,
`sage`), layout and captures:

| Layout   | Shows                                                                                             |
| -------- | ------------------------------------------------------------------------------------------------- |
| `bottom` | Caption at the top; the device bleeds off the bottom                                              |
| `top`    | The device bleeds off the top; caption at the bottom                                              |
| `dual`   | Two phones, one off the top and one off the bottom, caption between (tablets show the first only) |
| `fan`    | Six cards in two fans of three, one off the top and one off the bottom, caption between           |
| `card`   | Caption over the app icon and name, no device                                                     |

In a `fan`, the captures go left, front, right for the top fan and then the same for
the bottom one. Each size has its own card widths, angle and gaps (`fan` in
`presets.mjs`). A title with only one line can leave the cards short of the canvas
edge; the render then fails, so widen the cards.

Tablet panels ignore `bottom`, `top` and `dual`: they show the whole first
screen, top to bottom, under the caption.

`captions/<language>.json` holds a `title` for every panel ID, plus an optional
`subtitle` under it (the 2.0.0 set uses titles only). `\n` in a title sets an
intentional line break; subtitles wrap on their own into even lines. A `card`
panel also takes an optional `tagline`, shown under the app name. Text never
shrinks to fit: a caption that overflows its layout fails
the render, so shorten it.

Captions use Figtree, which has no Cyrillic, so Russian uses Inter instead
(`captionFonts` in `render.mjs`). The app name on the `card` panel is always Figtree.

## What belongs where

| Path            | Purpose                                                            |
| --------------- | ------------------------------------------------------------------ |
| `inputs.json`   | The capture file (and optional crop) for each slot, per device set |
| `panels.json`   | Panel order, background, layout and captures                       |
| `captions/`     | Titles (and optional subtitles), one file per caption language     |
| `presets.mjs`   | Output sizes, store folders, and caption language → store locales  |
| `render.mjs`    | Composes the panels and contact sheets                             |
| `verify.mjs`    | Checks exports and rejection of invalid inputs                     |
| `fonts.conf`    | Lists the font folders: Figtree, and Inter for Russian             |
| `demo-journal/` | Builds the made-up journal the captures show, with its two photos  |
| `.cache/fonts/` | Disposable font cache, recreated automatically and ignored by Git  |

`inputs.json` paths are relative to `apps/website/src/assets/screenshots/`.

## Demo journal

The captures show a made-up journal, not anyone's real entries. The `home-*` ones in
picture 03 use another made-up journal; see the
[captures README](../../apps/website/src/assets/screenshots/README.md).
`demo-journal/build.mjs` writes a Tackbok backup ZIP with 176 entry days (so the
timeline shows "175 days of gratitude" below yesterday's entry), an "On this day"
memory four years back, a text-to-speech voice note and two photos. Text lives in
`demo-journal/entries.mjs`.

The two photos are the maintainer's own, committed with their permission in
`demo-journal/photos/` with all metadata stripped. The script re-encodes every
photo, so EXIF and location data never reach the ZIP. It runs on macOS only
(`say`, `afconvert` and `afinfo` make the voice note):

```sh
bun marketing/screenshots/demo-journal/build.mjs
# Writes tackbok-demo-backup.zip to the system temp folder. Options:
#   --out=<file.zip> --today=YYYY-MM-DD --selfie=<photo> --restaurant=<photo>
#   --live-entry
```

`--live-entry` builds the journal for the website's hero recording instead: no
featured entry and 99 entry days, so writing that entry live on the capture day
makes it the 100th day and shows the achievement dialog.

Dates count back from the day you run it in this Mac's timezone, so build the ZIP
on the day you capture. iOS simulators use the Mac's timezone; set an Android
emulator to the same one, or "yesterday" and the milestone shift. The script
fails if the dates don't give 176 (or 99) separate days with exactly one four-year
"On this day" memory.

Restore it on a throwaway simulator or emulator through the welcome screen's
**Already have a journal? Restore or import it**, never on a personal device. The capture
steps are in the screenshots README linked above.

## Update screenshots or text

1. Replace the capture in `apps/website/src/assets/screenshots/`. Keep its native
   size. Phone sources must be at least 1080×2340 portrait; tablet sources at
   least 1640×2360 portrait.
2. Update its `file` and `crop` in `inputs.json` if the layout moved. Crop
   coordinates are pixels in the original image.
3. Edit captions in `captions/<language>.json`. For a new language, add its file
   and its store locales in `presets.mjs`. If Figtree lacks its letters, also add
   title and subtitle fonts to `captionFonts` in `render.mjs` and their folders to
   `fonts.conf`.
4. Render and inspect every contact sheet. Check text clipping, image sharpness,
   system bars, private information and accurate feature claims.

The renderer fits images proportionally and validates every input and caption
before writing any panels. A validation failure leaves existing exports
untouched, so check the command's exit status before using them. The font cache
can be deleted at any time.

## Store media rules

Captions, for both stores and every language (from Google Play's listing guidance):

- No ranking words: Best, #1, Top, Award-winning.
- No comparisons, and no other apps' names or logos.
- Keep the text short.

Panel 8 says "No ads" and "Free". Google's guidance says screenshot text "should not
indicate price and promotional information", so a reviewer could object. If one does,
drop those words.

The media below is made by hand and isn't in git:

- **App Store previews** (en-US only): H.264 High at Level 4.0, constant 30 fps, about
  11 Mbps CBR, with a silent stereo AAC track (256 kbps, 48 kHz), because Apple
  requires an audio track. iPhone is 886 × 1920 and iPad 1200 × 1600. Set each
  preview's poster frame; the default is 0:05.
- **App Store header** (iOS 27 product page): a still image without an alpha channel, or
  a 3840 × 1646 video. Video headers didn't play properly in App Store Connect for
  2.0.1, so it uses `header.png`. iPhone shows only the middle, so keep the mark inside
  Apple's 1646 × 661 safe area. Leave the search results asset empty: the App Store
  then shows the first screenshots. The header has no text, so every language can use
  the same file.
- **Video**: the 2.0 promo on YouTube. Google Play uses the
  [portrait cut](https://www.youtube.com/watch?v=yqcZss23SYY), so the tile is as tall as
  the screenshots; use the [landscape cut](https://www.youtube.com/watch?v=8M4ENzyOPC0)
  elsewhere. The other languages can leave it empty.
