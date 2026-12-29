import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  BODY_FONT_PACKS,
  DEFAULT_THEME_ID,
  DEFAULT_TITLE_FONT,
  FONT_TOKEN_KEYS,
  HEADER_TOKEN_KEYS,
  THEME_DEFINITIONS,
  THEME_TOKEN_KEYS,
  TITLE_FONTS,
  type ThemeDefinition,
  type ThemeId,
  getThemeDefinition,
  resolveThemeVariables,
} from './theme-tokens';

/**
 * Generates the mobile theme runtime artifacts from theme-tokens.ts.
 *
 * Single source of truth rule:
 * - Edit theme-tokens.ts when theme metadata or token values change.
 * - Do not hand-edit registry.cjs or generated sections in global.css.
 * - Re-run this script to regenerate those artifacts for runtime and tooling.
 *
 * This script is the single build step that keeps the typed theme source of truth
 * in sync with the files consumed by the app runtime and tooling:
 * - global.css: preserves handwritten CSS above the generated marker block and
 *   rewrites the generated theme token section below it.
 * - registry.cjs: generated CommonJS list of custom theme ids for metro.config.js.
 *
 * Re-running the script is safe and idempotent: manual CSS stays user-owned, while
 * the generated theme block and registry artifacts are replaced from the canonical
 * values in theme-tokens.ts.
 */

const THEME_TOKENS_SOURCE = 'src/lib/theme/theme-tokens.ts';
const GENERATED_THEME_START = '/* @generated theme-artifacts:start */';
const GENERATED_THEME_END = '/* @generated theme-artifacts:end */';

const themeDir = __dirname;
const appRoot = path.resolve(themeDir, '../..');
const globalCssPath = path.resolve(appRoot, 'global.css');
const registryCjsPath = path.resolve(themeDir, 'registry.cjs');

function getDefaultThemeDefinition(): ThemeDefinition {
  const defaultTheme = THEME_DEFINITIONS.find((theme) => theme.id === DEFAULT_THEME_ID);
  if (!defaultTheme) {
    throw new Error(
      `Default theme "${DEFAULT_THEME_ID}" is missing from theme definitions.`,
    );
  }
  return defaultTheme;
}

function assertDefaultThemeConsistency() {
  const defaultTheme = getDefaultThemeDefinition();

  if (defaultTheme.defaultTitleFontId !== DEFAULT_TITLE_FONT) {
    throw new Error(
      `DEFAULT_TITLE_FONT (${DEFAULT_TITLE_FONT}) must match the default theme's title font (${defaultTheme.defaultTitleFontId}).`,
    );
  }

  const titleFontIds = new Set(TITLE_FONTS.map((font) => font.id));
  for (const theme of THEME_DEFINITIONS) {
    if (!titleFontIds.has(theme.defaultTitleFontId)) {
      throw new Error(
        `Theme "${theme.id}" references unknown title font "${theme.defaultTitleFontId}".`,
      );
    }

    if (!BODY_FONT_PACKS[theme.bodyFontPackId]) {
      throw new Error(
        `Theme "${theme.id}" references unknown body font pack "${theme.bodyFontPackId}".`,
      );
    }
  }
}

function buildThemeCssVariableLines(themeId: ThemeId): string {
  const theme = getThemeDefinition(themeId);
  const resolvedVariables = resolveThemeVariables(theme);

  return [...THEME_TOKEN_KEYS, ...HEADER_TOKEN_KEYS, ...FONT_TOKEN_KEYS]
    .map((key) => `      ${key}: ${resolvedVariables[key]};`)
    .join('\n');
}

function buildGeneratedThemeFontTokensBlock(): string {
  const defaultTheme = getDefaultThemeDefinition();
  const resolvedVariables = resolveThemeVariables(defaultTheme);

  const lines = FONT_TOKEN_KEYS.map((key) => `  ${key}: ${resolvedVariables[key]};`).join(
    '\n',
  );

  return ['@theme {', lines, '}'].join('\n');
}

function buildGeneratedThemeVariantsLayer(): string {
  const blocks = THEME_DEFINITIONS.map((theme) => {
    const heading = `${theme.id.toUpperCase()} — ${theme.description}`;
    return [
      '    /* ═══════════════════════════════════════════',
      `       ${heading}`,
      '       ═══════════════════════════════════════════ */',
      `    @variant ${theme.id} {`,
      buildThemeCssVariableLines(theme.id),
      '    }',
    ].join('\n');
  }).join('\n\n');

  return ['@layer theme {', '  :root {', blocks, '  }', '}'].join('\n');
}

function buildGeneratedThemeArtifactsSection(): string {
  return [
    GENERATED_THEME_START,
    `/* Generated from ${THEME_TOKENS_SOURCE}. Do not edit by hand. */`,
    buildGeneratedThemeFontTokensBlock(),
    '',
    buildGeneratedThemeVariantsLayer(),
    GENERATED_THEME_END,
  ].join('\n');
}

function removeMarkedSection(
  content: string,
  startMarker: string,
  endMarker: string,
): string {
  const startIndex = content.indexOf(startMarker);
  if (startIndex === -1) return content;

  const endIndex = content.lastIndexOf(endMarker);
  if (endIndex === -1 || endIndex < startIndex) return content;

  const before = content.slice(0, startIndex).trimEnd();
  const after = content.slice(endIndex + endMarker.length).trimStart();

  if (before && after) {
    return `${before}\n\n${after}`;
  }
  return before || after;
}

function removeGeneratedThemeArtifactsSection(content: string): string {
  return removeMarkedSection(
    content,
    GENERATED_THEME_START,
    GENERATED_THEME_END,
  ).trimEnd();
}

function appendGeneratedThemeArtifactsSection(content: string): string {
  return `${content.trimEnd()}\n\n${buildGeneratedThemeArtifactsSection()}\n`;
}

function generateRegistryCjs(): string {
  const customThemeIds = THEME_DEFINITIONS.map((theme) => theme.id).filter(
    (id) => id !== DEFAULT_THEME_ID && id !== 'dark',
  );

  return [
    `// This file is generated from ${THEME_TOKENS_SOURCE}. Do not edit by hand.`,
    '',
    `module.exports = { CUSTOM_THEME_IDS: ${JSON.stringify(customThemeIds)} };`,
    '',
  ].join('\n');
}

function writeIfChanged(filePath: string, nextContent: string) {
  const currentContent = fs.existsSync(filePath)
    ? fs.readFileSync(filePath, 'utf-8')
    : null;

  if (currentContent !== nextContent) {
    fs.writeFileSync(filePath, nextContent);
  }
}

// global.css is split into two ownership zones:
// 1. Manual CSS above the generated marker block.
// 2. Generated theme CSS inside the marker block.
// Re-running this script preserves the manual section and replaces only the generated one.
function main() {
  assertDefaultThemeConsistency();

  const globalCss = fs.readFileSync(globalCssPath, 'utf-8');
  const nextGlobalCss = appendGeneratedThemeArtifactsSection(
    removeGeneratedThemeArtifactsSection(globalCss),
  );

  writeIfChanged(globalCssPath, nextGlobalCss);
  writeIfChanged(registryCjsPath, generateRegistryCjs());

  console.log('Generated theme artifacts from theme-tokens.ts');
}

main();
