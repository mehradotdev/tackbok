import { track } from '~/lib/analytics';
import { useSettingsStore } from '~/lib/settings';
import { getThemeConfig } from './themes';

/**
 * Makes a theme the person's own, as a pick in a theme picker does: the theme,
 * its timeline-border default, and the analytics event.
 */
export function chooseTheme(themeId: string) {
  const theme = getThemeConfig(themeId);
  const settings = useSettingsStore.getState();
  settings.setTheme(theme.id);
  settings.setShowTimelineBorders(theme.enableTimelineBorders);
  track('theme_changed', { theme: theme.id });
}
