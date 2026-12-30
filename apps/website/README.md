# Tackbok Website

The static Tackbok website is built with Astro, TypeScript, Tailwind CSS v4, and daisyUI.

See [CONTRIBUTING.md](../../CONTRIBUTING.md) for setup and the PR workflow, and
[development checks](../../docs/development-checks.md) for hooks and CI. Install
dependencies with `bun install --frozen-lockfile` from the repository root.

## Development

From `apps/website` (or use `bun run dev` from the repository root):

```sh
bun run dev
```

## Languages

The home page (`/` and `/sv`) and the FAQ (`/faq` and `/sv/faq`) are in English and
Swedish. Each pair shares `src/components/HomePage.astro` or `FaqPage.astro`, and the text
of each language, including the shared header and footer, is in `src/i18n/`. When you change
the English text, change the Swedish text too.

## Checks

```sh
bun run lint
bun run typecheck
bun run test
bun run build
```
