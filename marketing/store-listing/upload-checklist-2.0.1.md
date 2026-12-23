# Tackbok 2.0.1 store upload checklist

2.0.1 adds Portuguese. Every upload is done by hand. The other languages keep their
screenshots (see [`upload-checklist-2.0.0.md`](upload-checklist-2.0.0.md)), but their
descriptions now say 14 languages instead of 13.

Folder paths are relative to `marketing/screenshots/output/2.0.1/`, the renderer's
git-ignored output, which holds only the Portuguese set. Rebuild it from the
repository root with:

```sh
bun marketing/screenshots/render.mjs --locale=pt --out=marketing/screenshots/output/2.0.1
```

The text for every field is in [`store-text.md`](store-text.md) under
"Português (pt)". Brazil and Portugal get the same text and the same images; only
the file names differ.

## App Store Connect

App → 2.0.1 (Prepare for Submission) → language menu → add the language. Drag files
in name order (01 … 08).

| Language              | iPhone 6.3" (8 PNG)          | iPad 13" (8 PNG)          |
| --------------------- | ---------------------------- | ------------------------- |
| Portuguese (Brazil)   | `app-store/pt-BR/iphone-6.3` | `app-store/pt-BR/ipad-13` |
| Portuguese (Portugal) | `app-store/pt-PT/iphone-6.3` | `app-store/pt-PT/ipad-13` |

For each of the two languages:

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

| Language                     | Phone (8 PNG)             | 7-inch tablet (8 PNG)          |
| ---------------------------- | ------------------------- | ------------------------------ |
| Portuguese (Brazil), pt-BR   | `google-play/pt-BR/phone` | `google-play/pt-BR/tablet-7in` |
| Portuguese (Portugal), pt-PT | `google-play/pt-PT/phone` | `google-play/pt-PT/tablet-7in` |

For each of the two languages:

- [ ] App name, short description and full description.
- [ ] Phone and 7-inch tablet screenshots. Leave the 10-inch slot empty.
- [ ] The video URL can stay the English one.

For the 2.0.1 release itself, once for all languages:

- [ ] Release notes: paste all of [`play-release-notes.txt`](play-release-notes.txt),
      which includes `<pt-BR>` and `<pt-PT>`. It has no `<ru-RU>` block, same as for
      2.0.0; if Google Play has a Russian listing, add the Russian text from
      `store-text.md`.

For every language already on Google Play (and the Galaxy Store):

- [ ] Paste the full description from `store-text.md` again (it now says 14 languages).
- [ ] Galaxy Store: also paste What's new from `store-text.md`, emoji included.

`contact-sheets/` is for review only. Don't upload it.
