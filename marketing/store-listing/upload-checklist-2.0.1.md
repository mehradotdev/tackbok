# Tackbok 2.0.1 store upload checklist

2.0.1 adds Portuguese, and brings Russian to the App Store and Google Play (until now
it was only on the Galaxy Store). Every upload is done by hand. The languages already
listed keep their screenshots (see
[`upload-checklist-2.0.0.md`](upload-checklist-2.0.0.md)), but their descriptions now
say 14 languages instead of 13.

Folder paths are relative to `marketing/screenshots/output/`, the renderer's
git-ignored output. Use the Russian set in `2.0.1/`, which has cleaner titles in one
font; the one in `2.0.0/` is what the Galaxy Store has. Rebuild both languages from the
repository root with:

```sh
bun marketing/screenshots/render.mjs --locale=pt --out=marketing/screenshots/output/2.0.1
bun marketing/screenshots/render.mjs --locale=ru --out=marketing/screenshots/output/2.0.1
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
      for a header, use the en-US files from 2.0.0; they have no text.

For every language already on the App Store:

- [ ] Paste What's new from `store-text.md`, with the emoji removed.
- [ ] Paste the description from `store-text.md` again (it now says 14 languages).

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

For every language already on Google Play, and on the Galaxy Store (including Russian):

- [ ] Paste the full description from `store-text.md` again (it now says 14 languages).
- [ ] Galaxy Store: also paste What's new from `store-text.md`, emoji included.

`contact-sheets/` is for review only. Don't upload it.
