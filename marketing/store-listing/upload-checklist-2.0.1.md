# Tackbok 2.0.1 store upload checklist

2.0.1 adds Portuguese, and brings Russian to the App Store and Google Play (until now
it was only on the Galaxy Store). Picture 03 is new in every language, and the App Store
gets a new header. Every upload is done by hand. The languages already listed keep their
other seven screenshots, and their descriptions now say 14 languages instead of 13.

Folder paths are relative to `marketing/screenshots/output/`, the renderer's
git-ignored output. `2.0.1/` holds the full set in all seven languages. Rebuild it from
the repository root with the command below; it leaves the hand-made header alone.

```sh
bun marketing/screenshots/render.mjs --out=marketing/screenshots/output/2.0.1
```

The text for every field is in [`store-text.md`](store-text.md) under
"Português (pt)" and "Русский (ru)". Brazil and Portugal get the same text and the
same images; only the file names differ.

## App Store Connect

App → 2.0.1 (Prepare for Submission) → language menu → add the language. Drag files
in name order (01 … 08).

| Language                       | iPhone 6.3" (8 PNG)                | iPad 13" (8 PNG)                |
| ------------------------------ | ---------------------------------- | ------------------------------- |
| Portuguese (Brazil), `pt-BR`   | `2.0.1/app-store/pt-BR/iphone-6.3` | `2.0.1/app-store/pt-BR/ipad-13` |
| Portuguese (Portugal), `pt-PT` | `2.0.1/app-store/pt-PT/iphone-6.3` | `2.0.1/app-store/pt-PT/ipad-13` |
| Russian, `ru`                  | `2.0.1/app-store/ru/iphone-6.3`    | `2.0.1/app-store/ru/ipad-13`    |

For each of the three languages:

- [ ] iPhone 6.3" and iPad 13" screenshots.
- [ ] Promotional text, description and keywords on the version page.
- [ ] App name and subtitle under App Information.
- [ ] What's new, with the emoji removed.
- [ ] Support and marketing URLs, if they are empty: the same as en-US.
- [ ] Leave the previews empty, so the App Store shows the en-US ones. If it asks
      for a header, use the en-US files below; they have no text.

For every language already on the App Store:

- [ ] Replace picture 03 in both sizes, and keep it in third place. The other seven
      haven't changed. The files, in `2.0.1/app-store/<locale>/`:

      | Language          | `iphone-6.3/`                         | `ipad-13/`                         |
      | ----------------- | ------------------------------------- | ---------------------------------- |
      | English (U.S.)    | `03-themes-en-US-iphone-6.3.png`      | `03-themes-en-US-ipad-13.png`      |
      | Swedish           | `03-themes-sv-iphone-6.3.png`         | `03-themes-sv-ipad-13.png`         |
      | Spanish (Spain)   | `03-themes-es-ES-iphone-6.3.png`      | `03-themes-es-ES-ipad-13.png`      |
      | Spanish (Mexico)  | `03-themes-es-MX-iphone-6.3.png`      | `03-themes-es-MX-ipad-13.png`      |
      | Italian           | `03-themes-it-iphone-6.3.png`         | `03-themes-it-ipad-13.png`         |
      | French            | `03-themes-fr-FR-iphone-6.3.png`      | `03-themes-fr-FR-ipad-13.png`      |
      | French (Canada)   | `03-themes-fr-CA-iphone-6.3.png`      | `03-themes-fr-CA-ipad-13.png`      |

- [ ] Paste What's new from `store-text.md`, with the emoji removed.
- [ ] Paste the description from `store-text.md` again (it now says 14 languages).

### Header (iOS 27 product page)

App → 2.0.1 → en-US → Product Page Information → Header and Search Results → Header.
The files are in `2.0.1/app-store/en-US/creative/`.

- [ ] Replace the old header with `header.mp4` (3840 × 1646).
- [ ] If the video gets stuck, upload a still instead: `header.png` (Kristen) or
      `header-christmas.png`.
- [ ] Other languages: use the same files wherever App Store Connect asks. They have
      no text.

## Google Play Console

Grow → Store presence → Main store listing → Translations → add the language.

| Language                       | Phone (8 PNG)                   | 7-inch tablet (8 PNG)                |
| ------------------------------ | ------------------------------- | ------------------------------------ |
| Portuguese (Brazil), `pt-BR`   | `2.0.1/google-play/pt-BR/phone` | `2.0.1/google-play/pt-BR/tablet-7in` |
| Portuguese (Portugal), `pt-PT` | `2.0.1/google-play/pt-PT/phone` | `2.0.1/google-play/pt-PT/tablet-7in` |
| Russian, `ru-RU`               | `2.0.1/google-play/ru-RU/phone` | `2.0.1/google-play/ru-RU/tablet-7in` |

For each of the three languages:

- [ ] App name, short description and full description.
- [ ] Phone and 7-inch tablet screenshots. Leave the 10-inch slot empty.
- [ ] The video URL can stay the English one.

For the 2.0.1 release itself, once for all languages:

- [ ] Release notes: paste all of [`play-release-notes.txt`](play-release-notes.txt),
      which includes `<pt-BR>`, `<pt-PT>` and `<ru-RU>`. Add the three languages to
      the store listing first.

For every language already on Google Play:

- [ ] Replace picture 03 in both sizes, and keep it in third place. The other seven
      haven't changed. The files, in `2.0.1/google-play/<locale>/`:

      | Language                | `phone/`                      | `tablet-7in/`                      |
      | ----------------------- | ----------------------------- | ---------------------------------- |
      | English (US)            | `03-themes-en-US-phone.png`   | `03-themes-en-US-tablet-7in.png`   |
      | Swedish                 | `03-themes-sv-SE-phone.png`   | `03-themes-sv-SE-tablet-7in.png`   |
      | Spanish (Spain)         | `03-themes-es-ES-phone.png`   | `03-themes-es-ES-tablet-7in.png`   |
      | Spanish (Latin America) | `03-themes-es-419-phone.png`  | `03-themes-es-419-tablet-7in.png`  |
      | Spanish (US)            | `03-themes-es-US-phone.png`   | `03-themes-es-US-tablet-7in.png`   |
      | Italian                 | `03-themes-it-IT-phone.png`   | `03-themes-it-IT-tablet-7in.png`   |
      | French (France)         | `03-themes-fr-FR-phone.png`   | `03-themes-fr-FR-tablet-7in.png`   |
      | French (Canada)         | `03-themes-fr-CA-phone.png`   | `03-themes-fr-CA-tablet-7in.png`   |

- [ ] Paste the full description from `store-text.md` again (it now says 14 languages).

## Galaxy Store

For every language already there:

- [ ] Replace picture 03 with the Google Play phone one from the table above.
- [ ] Russian: replace all eight with `2.0.1/google-play/ru-RU/phone`, because its
      titles have a new font.
- [ ] Paste What's new (emoji included) and the full description from `store-text.md`.

`contact-sheets/` is for review only. Don't upload it.
