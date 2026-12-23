import type { BackdropId } from '~/lib/theme/registry';

/**
 * Stills of each backdrop as the theme picker's cards show it (`preview` on,
 * laid out at the card body's size), so opening the picker draws pictures
 * instead of starting a live Skia scene per card (#312). WebP from
 * `scripts/art/render-picker-thumbnails.cjs`; re-run it after changing a
 * backdrop or its theme's colours. `phone` is a two-column phone card (176 × 160 pt at 3x), `tablet`
 * a wide tablet card (380 × 170 pt at 2x). New Year's clock is drawn at five
 * to midnight, not the current time.
 */
export const PICKER_STILLS: Record<BackdropId, { phone: number; tablet: number }> = {
  bea: {
    phone: require('../../../assets/images/picker/bea-phone.webp'),
    tablet: require('../../../assets/images/picker/bea-tablet.webp'),
  },
  botanical: {
    phone: require('../../../assets/images/picker/botanical-phone.webp'),
    tablet: require('../../../assets/images/picker/botanical-tablet.webp'),
  },
  camino: {
    phone: require('../../../assets/images/picker/camino-phone.webp'),
    tablet: require('../../../assets/images/picker/camino-tablet.webp'),
  },
  'camino-night': {
    phone: require('../../../assets/images/picker/camino-night-phone.webp'),
    tablet: require('../../../assets/images/picker/camino-night-tablet.webp'),
  },
  christmas: {
    phone: require('../../../assets/images/picker/christmas-phone.webp'),
    tablet: require('../../../assets/images/picker/christmas-tablet.webp'),
  },
  denise: {
    phone: require('../../../assets/images/picker/denise-phone.webp'),
    tablet: require('../../../assets/images/picker/denise-tablet.webp'),
  },
  erika: {
    phone: require('../../../assets/images/picker/erika-phone.webp'),
    tablet: require('../../../assets/images/picker/erika-tablet.webp'),
  },
  giuseppe: {
    phone: require('../../../assets/images/picker/giuseppe-phone.webp'),
    tablet: require('../../../assets/images/picker/giuseppe-tablet.webp'),
  },
  helena: {
    phone: require('../../../assets/images/picker/helena-phone.webp'),
    tablet: require('../../../assets/images/picker/helena-tablet.webp'),
  },
  higa: {
    phone: require('../../../assets/images/picker/higa-phone.webp'),
    tablet: require('../../../assets/images/picker/higa-tablet.webp'),
  },
  kitchenwiz: {
    phone: require('../../../assets/images/picker/kitchenwiz-phone.webp'),
    tablet: require('../../../assets/images/picker/kitchenwiz-tablet.webp'),
  },
  kristen: {
    phone: require('../../../assets/images/picker/kristen-phone.webp'),
    tablet: require('../../../assets/images/picker/kristen-tablet.webp'),
  },
  'new-year': {
    phone: require('../../../assets/images/picker/new-year-phone.webp'),
    tablet: require('../../../assets/images/picker/new-year-tablet.webp'),
  },
  poonam: {
    phone: require('../../../assets/images/picker/poonam-phone.webp'),
    tablet: require('../../../assets/images/picker/poonam-tablet.webp'),
  },
  shadow: {
    phone: require('../../../assets/images/picker/shadow-phone.webp'),
    tablet: require('../../../assets/images/picker/shadow-tablet.webp'),
  },
  shiro: {
    phone: require('../../../assets/images/picker/shiro-phone.webp'),
    tablet: require('../../../assets/images/picker/shiro-tablet.webp'),
  },
};

/** Card aspect (width / height) halfway between the phone and tablet stills. */
const WIDE_CARD_ASPECT = 1.65;

/** Whether a card body of this size is closer to the tablet still's shape. */
export function isWideCard(width: number, height: number): boolean {
  return width / Math.max(height, 1) > WIDE_CARD_ASPECT;
}
