import { parseVersion } from '~/lib/appVersion';
import { activeSeasonalEvent } from '~/lib/seasonal/events';
import type { ThemeConfig, ThemeId } from './themes';

/**
 * Themes the theme picker shows in its "New" section, in display order. The section shows while
 * the app's MAJOR.MINOR matches `version`, so it disappears in the next minor
 * release unless that release lists its own themes here.
 */
export const NEW_THEMES: { version: string; ids: readonly ThemeId[] } = {
  version: '2.0.0',
  ids: [
    'kitchenwiz',
    'denise',
    'giuseppe',
    'erika',
    'bea',
    'kristen',
    'higa',
    'christmas',
    'new-year',
  ],
};

export interface ThemeGroups {
  /** Empty when there is no "New" section. */
  newThemes: ThemeConfig[];
  otherThemes: ThemeConfig[];
}

/**
 * Splits `themes` into the "New" section, in listed order, and the rest, in
 * registry order. During a seasonal event with festive touches on, its suggested themes lead
 * the "New" section.
 */
export function groupThemes(
  themes: readonly ThemeConfig[],
  appVersion: string | null,
  options: { date?: Date; festive?: boolean; newThemes?: typeof NEW_THEMES } = {},
): ThemeGroups {
  const { date = new Date(), festive = true, newThemes: listed = NEW_THEMES } = options;
  const app = parseVersion(appVersion);
  const list = parseVersion(listed.version);
  const current = app && list && app[0] === list[0] && app[1] === list[1];
  if (!current) return { newThemes: [], otherThemes: [...themes] };

  const isNew = (theme: ThemeConfig) => listed.ids.includes(theme.id);
  const seasonal: readonly string[] = festive
    ? (activeSeasonalEvent(date)?.suggestion?.themes ?? [])
    : [];
  const rank = (theme: ThemeConfig) => {
    const index = seasonal.indexOf(theme.id);
    return index === -1 ? seasonal.length : index;
  };
  const listedIndex = (theme: ThemeConfig) => listed.ids.indexOf(theme.id);
  const newThemes = themes
    .filter(isNew)
    .sort((a, b) => rank(a) - rank(b) || listedIndex(a) - listedIndex(b));
  return { newThemes, otherThemes: themes.filter((theme) => !isNew(theme)) };
}
