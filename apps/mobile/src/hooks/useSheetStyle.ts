import { useCSSVariable } from 'uniwind';
import { DEFAULT_THEME_SHEET_RADIUS } from '~/lib/theme/themes';

/** The look every bottom sheet shares; spread it on the `TrueSheet`. */
export function useSheetStyle() {
  const [backgroundColor, themeRadius, grabberColor] = useCSSVariable([
    '--color-background',
    '--theme-radius',
    '--color-muted-foreground',
  ]);
  return {
    cornerRadius: String(themeRadius) === '0' ? 0 : DEFAULT_THEME_SHEET_RADIUS,
    grabber: true,
    grabberOptions: { topMargin: 8, color: grabberColor as string, adaptive: false },
    backgroundStyle: { backgroundColor: backgroundColor as string },
  };
}
