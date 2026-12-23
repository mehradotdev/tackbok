import { Image } from 'react-native';
import { Skia, type SkImage } from 'react-native-skia';

/**
 * Frozen pictures of each theme's backdrop, so the show never runs live art.
 * Each is the backdrop with `preview` on a portrait phone (402 × 874 pt) at 2x,
 * saved as WebP at quality 72 (8–36 KB). Recapture one when its art changes.
 * Themes without art show their background colour instead.
 */
const STILLS: Partial<Record<string, number>> = {
  bea: require('../../../../assets/images/welcome/bea.webp'),
  camino: require('../../../../assets/images/welcome/camino.webp'),
  'camino-night': require('../../../../assets/images/welcome/camino-night.webp'),
  christmas: require('../../../../assets/images/welcome/christmas.webp'),
  clemens: require('../../../../assets/images/welcome/clemens.webp'),
  denise: require('../../../../assets/images/welcome/denise.webp'),
  erika: require('../../../../assets/images/welcome/erika.webp'),
  giuseppe: require('../../../../assets/images/welcome/giuseppe.webp'),
  helena: require('../../../../assets/images/welcome/helena.webp'),
  higa: require('../../../../assets/images/welcome/higa.webp'),
  kitchenwiz: require('../../../../assets/images/welcome/kitchenwiz.webp'),
  kristen: require('../../../../assets/images/welcome/kristen.webp'),
  'new-year': require('../../../../assets/images/welcome/new-year.webp'),
  poonam: require('../../../../assets/images/welcome/poonam.webp'),
  shadow: require('../../../../assets/images/welcome/shadow.webp'),
  shiro: require('../../../../assets/images/welcome/shiro.webp'),
};

/**
 * Circle crops of the stills for the welcome screen's theme dial (192 px
 * WebP, about 1–4 KB). Themes without one show their colours instead.
 */
export const THUMBS: Partial<Record<string, number>> = {
  bea: require('../../../../assets/images/welcome/thumbs/bea.webp'),
  camino: require('../../../../assets/images/welcome/thumbs/camino.webp'),
  'camino-night': require('../../../../assets/images/welcome/thumbs/camino-night.webp'),
  christmas: require('../../../../assets/images/welcome/thumbs/christmas.webp'),
  clemens: require('../../../../assets/images/welcome/thumbs/clemens.webp'),
  denise: require('../../../../assets/images/welcome/thumbs/denise.webp'),
  erika: require('../../../../assets/images/welcome/thumbs/erika.webp'),
  giuseppe: require('../../../../assets/images/welcome/thumbs/giuseppe.webp'),
  helena: require('../../../../assets/images/welcome/thumbs/helena.webp'),
  higa: require('../../../../assets/images/welcome/thumbs/higa.webp'),
  kitchenwiz: require('../../../../assets/images/welcome/thumbs/kitchenwiz.webp'),
  kristen: require('../../../../assets/images/welcome/thumbs/kristen.webp'),
  'new-year': require('../../../../assets/images/welcome/thumbs/new-year.webp'),
  poonam: require('../../../../assets/images/welcome/thumbs/poonam.webp'),
  shadow: require('../../../../assets/images/welcome/thumbs/shadow.webp'),
  shiro: require('../../../../assets/images/welcome/thumbs/shiro.webp'),
};

/**
 * The stills are portrait phone pictures. Tablets would stretch them and
 * landscape would crop most of the art away, so those show colours and fonts.
 */
export function canShowStills(width: number, height: number) {
  return height > width && width < 600;
}

/** Decodes a still on a background thread, so the frame that first draws it
 *  doesn't wait. Resolves to null for themes without art. */
export async function loadStill(themeId: string): Promise<SkImage | null> {
  const asset = STILLS[themeId];
  if (asset === undefined) return null;
  const uri = Image.resolveAssetSource(asset)?.uri;
  if (!uri) return null;
  const data = await Skia.Data.fromURI(uri);
  const encoded = Skia.Image.MakeFromEncoded(data);
  return encoded ? encoded.makeRasterImage() : null;
}
