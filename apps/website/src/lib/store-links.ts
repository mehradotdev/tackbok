import type { ImageMetadata } from 'astro';
import appStoreBadge from '~/assets/app-store.svg';
import type { Lang } from '~/i18n';
import galaxyStoreBadge from '~/assets/galaxy-store.svg';
import googlePlayBadge from '~/assets/google-play.svg';

export interface StoreLink {
  /** Sent with the website's `store_badge_click` analytics event. */
  id: 'google_play' | 'app_store' | 'galaxy_store';
  /** Plain store listing, for structured data. */
  url: string;
  /** The listing with a short campaign parameter, so the store consoles can
      count installs that came from the website. */
  websiteHref: string;
  badge: ImageMetadata;
}

const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=dev.mehra.tackbok';
const APP_STORE_URLS = {
  en: 'https://apps.apple.com/us/app/tackbok-gratitude-journal/id6757330507',
  sv: 'https://apps.apple.com/se/app/tackbok-tacksamhetsdagbok/id6757330507',
};
// Galaxy Store links carry no parameters on purpose (#112).
const GALAXY_STORE_URL = 'https://galaxystore.samsung.com/detail/dev.mehra.tackbok';

/** The store listings, in the page's language where the store has one. */
export function getStoreLinks(lang: Lang): StoreLink[] {
  const googlePlayUrl = lang === 'en' ? GOOGLE_PLAY_URL : `${GOOGLE_PLAY_URL}&hl=${lang}`;
  return [
    {
      id: 'google_play',
      url: googlePlayUrl,
      websiteHref: `${googlePlayUrl}&referrer=utm_source%3Dwebsite`,
      badge: googlePlayBadge,
    },
    {
      id: 'app_store',
      url: APP_STORE_URLS[lang],
      websiteHref: `${APP_STORE_URLS[lang]}?ct=website`,
      badge: appStoreBadge,
    },
    {
      id: 'galaxy_store',
      url: GALAXY_STORE_URL,
      websiteHref: GALAXY_STORE_URL,
      badge: galaxyStoreBadge,
    },
  ];
}
