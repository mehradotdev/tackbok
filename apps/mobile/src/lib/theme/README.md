# Themes

`theme-tokens.ts` is the single source of truth for themes, title fonts and
body-font packs. Edit it, then run `bun run generate:themes`.

Never hand-edit what is generated: `registry.js`, `registry.cjs`, `registry.d.ts`,
the block between the `@generated theme-artifacts` markers in `src/global.css`, and
`src/uniwind-types.d.ts` (written by Uniwind when Metro runs).

| File                          | What it is                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------ |
| `theme-tokens.ts`             | Themes, fonts, colours, artwork palettes and contrast settings                 |
| `generate-theme-artifacts.ts` | Writes the registry files and the generated block in `src/global.css`          |
| `registry.*`                  | Generated for the app (`.js`), Metro and other Node tools (`.cjs`), TypeScript |
| `themes.ts`                   | Helpers the app uses; import these rather than the registry                    |
| `fonts.ts`                    | Loads the font files; names must match those in `theme-tokens.ts`              |
| `typography.ts`               | Heading metrics and font overrides through `Uniwind.updateCSSVariables()`      |
| `newThemes.ts`                | Which themes the picker lists under "New"                                      |

Themes switch with `Uniwind.setTheme()`. `Uniwind.updateCSSVariables()` is only for
a user's own overrides, such as a title font, never for defining a theme.

CSS you add to `src/global.css` above the markers survives regeneration. If the file
is missing, the generator creates it again, without your additions.

## Commands

From `apps/mobile`:

- `bun run generate:themes`: write the generated files.
- `bun run test:theme`: check that they match `theme-tokens.ts`, Uniwind's types included.
- `bun run generate:themes:verify`: both.

## Adding or changing a theme

1. Edit `THEME_DEFINITIONS` in `theme-tokens.ts`, and add any new body-font pack or
   title font there too. The home header bar uses `--color-header` and
   `--color-header-foreground`, which follow `primary` unless the theme sets both.
2. Run `bun run generate:themes`.
3. If you added, removed or renamed a theme ID, run Metro once so Uniwind refreshes
   `src/uniwind-types.d.ts`; the next step fails without it.
4. Run `bun run test:theme`.
5. To show it in the picker's "New" section, list its ID in `newThemes.ts`. The
   section shows only while the app's MAJOR.MINOR matches that list's `version`, so
   a new release replaces the list and its version.

## Adding a title font

1. Add the font to `TITLE_FONTS` in `theme-tokens.ts`.
2. Add it to `scripts/patch-font-metrics.py` and run the script as its docstring says.
   Google Fonts pad their vertical metrics, and Android turns that padding into
   clipped descenders at heading sizes, so we ship patched copies in `assets/fonts/`,
   next to their licence.
3. Load the patched file in `fonts.ts`.
4. If the script says the letters are taller than Tailwind's heading line heights
   (only Gloria Hallelujah so far), add heading metrics in `typography.ts`.
5. To make it a theme's default, set that theme's `defaultTitleFontId`.
6. Run `bun run generate:themes`.

## Backdrops

A theme's optional `backdropId` gives it full-screen art from
`src/components/backdrops/`. Screens mount `ThemeBackdrop`, which draws nothing for a
theme without one.

To add one:

1. Build the component in `src/components/backdrops/`: colours from the theme tokens
   (`useCSSVariable`), one absolute-fill Skia canvas, and a `preview` prop that freezes it.
2. Set `backdropId` on the theme and run `bun run generate:themes`.
3. Register the component in `BACKDROPS` in `ThemeBackdrop.tsx`.
4. Run `node scripts/art/render-picker-thumbnails.cjs` and add the stills to
   `PICKER_STILLS` in `picker-stills.ts`. The theme picker shows these stills, not the
   live scene, so **run the script again whenever a backdrop or its theme's colours
   change**.

TypeScript reports an error until steps 3 and 4 are done.

### Rules for every scene

- Draw detailed layers once with `useBakedTexture`; only cheap layers may run every
  frame. No blur on moving layers: in the meadow it cost about a sixth of a core on
  Android (#359).
- Motion follows the shared clocks in `scene-kit.tsx`, at the rates in
  `backdrop-fps.ts`. It stops when the screen loses focus, is covered or goes to the
  background. Loop periods should divide the clock's six-hour wrap (`loop-phase.ts`).
- Reduce Motion, picker previews and screens that mount `ThemeBackdrop still` show a
  still scene.
- Derive animated transforms as whole arrays. Do not nest shared values inside a
  regular transform array.
- Paint the theme's background colour or a gradient first, so a failed shader still
  leaves a usable screen.
- Wider screens show more of the scene; do not stretch phone art.
- Journal text sits directly on the art. Keep it at 4.5:1 or better, apart from the
  exceptions below.

### Scenes, checks and accepted contrast

How a scene looks and moves is in its shader or component file. Contrast is
for body text (`--color-foreground`); muted text is not checked.

| Scenes               | Component           | Check in `scripts/art/`                 | Accepted below 4.5:1                                                                    |
| -------------------- | ------------------- | --------------------------------------- | --------------------------------------------------------------------------------------- |
| Clemens              | `BotanicalBackdrop` | none                                    |                                                                                         |
| Helena, Poonam       | `SkyBackdrop`       | `render-meadow.cjs`                     | Helena's darkest grass, about 2.1:1 (the script fails below 2:1)                        |
| Camino, Camino Night | `CaminoBackdrop`    | `render-camino.cjs`                     | none                                                                                    |
| Shiro, Shadow        | `PetBackdrop`       | `render-shiro.cjs`, `render-shadow.cjs` | not measured                                                                            |
| Bea, Denise, Kristen | `FriendBackdrops`   | `render-friends.cjs`                    | none                                                                                    |
| Giuseppe             | `FriendBackdrops`   | `render-friends.cjs`                    | The lit cairn (about 2:1) and the sun's glow (about 3:1); reported only                 |
| Higa                 | `FriendBackdrops`   | `render-friends.cjs`                    | none for body text; muted text drops to about 3.4:1                                     |
| Erika                | `FriendBackdrops`   | `render-friends.cjs`                    | The lantern's glass                                                                     |
| KitchenWiz           | `FriendBackdrops`   | `render-friends.cjs`                    | The bare walnut board, close to 1:1                                                     |
| Christmas, New Year  | `FestiveBackdrops`  | `render-festive.cjs`                    | Small bright details, about 2–3% of pixels, up to 4% during the confetti; reported only |

The owner chose these exceptions, so do not "fix" them without asking.

Run these check scripts with `node` from `apps/mobile`. Each compiles the real shaders or paths
and writes images to a folder in `/tmp` (the script names it; pass another folder as
the first argument). They run on the CPU, so they say nothing about GPU speed or
battery use: check motion on a phone. `render-friends.cjs` takes from 15 minutes to
over half an hour, `render-festive.cjs` about 8 minutes.

Some art is built from source files:

- **Shiro and Shadow:** SVG layers; see [Shiro](../../../assets/images/shiro-dog-vector/README.md)
  and [Shadow](../../../assets/images/shadow-cat-vector/README.md).
- **Denise:** her figure and head ship as WebP stills, because compiling their shaders
  took about 2 seconds on an Android phone at every launch (#340). After changing
  `DENISE_FIGURE`, `DENISE_HEAD` or their boxes, run
  `node scripts/art/render-denise-stills.cjs` (`--check` reports stale stills without
  writing). Her outlines come from `scripts/art/generate-denise-outlines.py`.
- **KitchenWiz:** a collaboration with KitchenWiz (kitchenwiz.se). The monogram on the
  maple board is `KITCHENWIZ_MONOGRAM`.

`src/components/backdrops/celebration.ts` decides when Christmas and New Year play their special-day
celebration on the home screen: once per opening on 24, 25 and 31 December and
1 January, unless Reduce Motion is on or "Festive touches" is off.
