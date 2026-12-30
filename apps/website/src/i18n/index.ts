import { pagePath } from '~/lib/page-path';
import { en } from './en';
import { sv } from './sv';

export type Lang = 'en' | 'sv';

export const text = { en, sv };

/** The home page of each language. Only the home page is translated. */
export const homePaths = { en: '/', sv: '/sv' };

export const languageNames = { en: 'English', sv: 'Svenska' };

/** The language of a page: Swedish on /sv, English everywhere else. */
export function pageLang(url: URL): Lang {
  return pagePath(url.pathname) === homePaths.sv ? 'sv' : 'en';
}
