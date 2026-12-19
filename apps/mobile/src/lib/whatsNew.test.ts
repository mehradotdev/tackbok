import { WHATS_NEW_CARD_DAYS, whatsNewCardVersion } from './whatsNew';

const day = 24 * 60 * 60 * 1000;
const card = { version: '2.1.0', since: 1_800_000_000_000 };
const storeUpdate = {
  latest: '2.1.1',
  storeUrl: 'https://apps.apple.com/us/app/tackbok-gratitude-journal/id6757330507',
  required: false,
};

test('shows the updated version until it is read or closed (the card is cleared)', () => {
  expect(whatsNewCardVersion(card, null, card.since)).toBe('2.1.0');
  expect(whatsNewCardVersion(null, null, card.since)).toBeNull();
});

test('leaves on its own two weeks after it appeared', () => {
  expect(WHATS_NEW_CARD_DAYS).toBe(14);
  expect(whatsNewCardVersion(card, null, card.since + 14 * day - 1)).toBe('2.1.0');
  expect(whatsNewCardVersion(card, null, card.since + 14 * day)).toBeNull();
});

test('a clock set back keeps it', () => {
  expect(whatsNewCardVersion(card, null, card.since - day)).toBe('2.1.0');
});

test('steps aside while a newer store version is out', () => {
  expect(whatsNewCardVersion(card, storeUpdate, card.since)).toBeNull();
});
