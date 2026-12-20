import type { WhatsNewCard } from '~/lib/settings';
import type { StoreUpdatePrompt } from '~/lib/storeUpdate';

/** English only: the release notes live on the website, not in the catalogs. */
export const CHANGELOG_URL = 'https://tackbok.org/changelog';

/** Unread, the card leaves on its own after this long. */
export const WHATS_NEW_CARD_DAYS = 14;
const WHATS_NEW_CARD_MS = WHATS_NEW_CARD_DAYS * 24 * 60 * 60 * 1000;

/**
 * The version the profile menu's "What's new" card announces now, or null. It
 * goes once read or closed (the card is cleared), after two weeks unread, and
 * while a newer store version is out: news of an outdated version helps no one.
 */
export function whatsNewCardVersion(
  card: WhatsNewCard | null,
  storeUpdate: StoreUpdatePrompt | null,
  now: number = Date.now(),
): string | null {
  if (!card || storeUpdate) return null;
  // A clock set back keeps it, rather than hiding it early.
  if (now - card.since >= WHATS_NEW_CARD_MS) return null;
  return card.version;
}
