import { pagePath } from '~/lib/page-path';
import { en } from './en';
import { sv } from './sv';

export type Lang = 'en' | 'sv';

export const text = { en, sv };

// The pages that exist in both languages. Every other page is only in English.
export const homePaths = { en: '/', sv: '/sv' };
export const faqPaths = { en: '/faq', sv: '/sv/faq' };

export const languageNames = { en: 'English', sv: 'Svenska' };

/** The language of a page: Swedish on /sv and below it, English everywhere else. */
export function pageLang(url: URL): Lang {
  return /^\/sv(\/|$)/.test(pagePath(url.pathname)) ? 'sv' : 'en';
}

/** The path of this page in each language, or undefined if it is only in English. */
export function translatedPaths(url: URL): Record<Lang, string> | undefined {
  const path = pagePath(url.pathname);
  return [homePaths, faqPaths].find((paths) => paths[pageLang(url)] === path);
}
