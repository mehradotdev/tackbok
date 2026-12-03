import { getThemeDefinition } from '~/lib/theme/theme-tokens';
import { getThemeConfig, type ThemeId } from '~/lib/theme/themes';
import { getThemeDefaultTitleFontId, getTitleFont } from '~/lib/theme/typography';

/**
 * "Thank you" in the app's languages, plus a few more. These are fixed words in
 * their own languages, not translated messages, so they stay out of the
 * catalogs. Swedish is left out: the show ends on its "Tack".
 */
export interface Greeting {
  lang: string;
  word: string;
  /** Latin script: drawn in the theme's title font; other scripts use the system font. */
  latin: boolean;
  rtl?: boolean;
}

export const GREETINGS: readonly Greeting[] = [
  { lang: 'en', word: 'Thank you', latin: true },
  { lang: 'es', word: 'Gracias', latin: true },
  { lang: 'fr', word: 'Merci', latin: true },
  { lang: 'hi', word: 'धन्यवाद', latin: false },
  { lang: 'ko', word: '감사합니다', latin: false },
  { lang: 'ru', word: 'Спасибо', latin: false },
  { lang: 'ar', word: 'شكرًا', latin: false, rtl: true },
  { lang: 'it', word: 'Grazie', latin: true },
  { lang: 'he', word: 'תודה', latin: false, rtl: true },
  { lang: 'de', word: 'Danke', latin: true },
  { lang: 'zh-CN', word: '谢谢', latin: false },
  { lang: 'zh-TW', word: '謝謝', latin: false },
];

/** Themes shown behind the greetings, light and dark in turn. Festive themes
 *  stay out: the screen is seen all year and on replay. */
export const SHOWCASE_THEMES: readonly ThemeId[] = [
  'bea',
  'higa',
  'lavender',
  'poonam',
  'kristen',
  'denise',
  'camino',
  'giuseppe',
  'sakura',
  'hecker',
  'shiro',
];

/** Greetings before "Tack". Keeps the show under five seconds (WCAG 2.2.2). */
export const GREETING_COUNT = 6;

/** Show timing in ms. Greeting k sits on showcase theme k; the last beat
 *  opens on the person's own theme with "Tack", which then grows into "Tackbok". */
export const TIMING = {
  start: 300,
  beat: 540,
  wipe: 400,
  hold: 300,
  grow: 520,
} as const;

export function showLength(count = GREETING_COUNT) {
  const finalEnd = TIMING.start + (count + 1) * TIMING.beat;
  return { finalEnd, total: finalEnd + TIMING.hold + TIMING.grow };
}

/**
 * The shape of each wipe, in a fixed order so the show has a rhythm: two sides,
 * top and bottom, a corner, then a half-circle fan. Directions are for LTR and
 * mirror in RTL. kind 0 is a straight edge moving along `dir`; kind 1 is a fan
 * pivoting at the bottom centre (spin 1 clockwise). The final reveal is always
 * a circle opening from the logo.
 */
export const RHYTHM: readonly { kind: 0 | 1; dir: [number, number]; spin: number }[] = [
  { kind: 0, dir: [1, 0], spin: 0 },
  { kind: 0, dir: [-1, 0], spin: 0 },
  { kind: 0, dir: [0, 1], spin: 0 },
  { kind: 0, dir: [0, -1], spin: 0 },
  { kind: 0, dir: [1, 1], spin: 0 },
  { kind: 1, dir: [0, 0], spin: 1 },
];

/** The person's own language comes first. */
export function orderGreetings(locale: string, count = GREETING_COUNT): Greeting[] {
  const own = GREETINGS.find((g) => g.lang === locale);
  const rest = GREETINGS.filter((g) => g !== own);
  return (own ? [own, ...rest] : rest).slice(0, count);
}

export interface ShowStop {
  themeId: ThemeId;
  background: string;
  foreground: string;
  titleFamily: string;
}

export function stopFor(themeId: string): ShowStop {
  const id = getThemeConfig(themeId).id;
  const tokens: Record<string, string> = getThemeDefinition(id).tokens;
  return {
    themeId: id,
    background: tokens['--color-background']!,
    foreground: tokens['--color-foreground']!,
    titleFamily: getTitleFont(getThemeDefaultTitleFontId(id)).fontFamily,
  };
}

/**
 * Stops of the show: the person's theme, the showcase themes, and their theme
 * again. Their own theme is skipped in the middle so no wipe repeats a picture.
 */
export function showStops(currentThemeId: string, count = GREETING_COUNT): ShowStop[] {
  const current = stopFor(currentThemeId);
  const middle = SHOWCASE_THEMES.filter((id) => id !== current.themeId)
    .slice(0, count)
    .map(stopFor);
  return [current, ...middle, current];
}
