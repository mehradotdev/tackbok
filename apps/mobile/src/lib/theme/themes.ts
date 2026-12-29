import {
  DEFAULT_THEME_ID,
  THEME_DEFINITIONS,
  type ThemeDefinition,
  type ThemeId,
  type ThemeVariant,
  type TitleFontId,
} from './theme-tokens';

export { DEFAULT_THEME_ID, type ThemeId };

export type BackdropId = Extract<ThemeDefinition, { backdropId: string }>['backdropId'];

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  description: string;
  variant: ThemeVariant;
  enableTimelineBorders: boolean;
  backdropId?: BackdropId;
  defaultTitleFontId: TitleFontId;
}

export const THEMES: readonly ThemeConfig[] = THEME_DEFINITIONS;
export const THEME_IDS = THEMES.map((theme) => theme.id);

/** Safe default for sheet corner radius when it isn't zero (e.g. brutalism) */
export const DEFAULT_THEME_SHEET_RADIUS = 24;

/** Get config for a theme ID (unknown/removed ids fall back to the default theme) */
export function getThemeConfig(id: string): ThemeConfig {
  return (
    THEMES.find((t) => t.id === id) ??
    THEMES.find((t) => t.id === DEFAULT_THEME_ID) ??
    THEMES[0]!
  );
}

/** Whether a theme ID maps to a dark variant */
export function isThemeDark(id: string): boolean {
  return getThemeConfig(id).variant === 'dark';
}
