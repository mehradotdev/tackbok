import { Image } from 'react-native';
import { Skia, type SkImage } from 'react-native-skia';

/**
 * Frozen pictures of each theme's backdrop, so the show never runs live art.
 * Each is the backdrop with `preview` on a portrait phone (402 × 874 pt) at 2x,
 * saved as WebP at quality 72 (8–18 KB). Recapture one when its art changes.
 * Themes without art show their background colour instead.
 */
const STILLS: Partial<Record<string, number>> = {
  bea: require('../../../../assets/images/welcome/bea.webp'),
  camino: require('../../../../assets/images/welcome/camino.webp'),
  'camino-night': require('../../../../assets/images/welcome/camino-night.webp'),
  clemens: require('../../../../assets/images/welcome/clemens.webp'),
  denise: require('../../../../assets/images/welcome/denise.webp'),
  erika: require('../../../../assets/images/welcome/erika.webp'),
  giuseppe: require('../../../../assets/images/welcome/giuseppe.webp'),
  helena: require('../../../../assets/images/welcome/helena.webp'),
  higa: require('../../../../assets/images/welcome/higa.webp'),
  kristen: require('../../../../assets/images/welcome/kristen.webp'),
  poonam: require('../../../../assets/images/welcome/poonam.webp'),
  shadow: require('../../../../assets/images/welcome/shadow.webp'),
  shiro: require('../../../../assets/images/welcome/shiro.webp'),
};

/**
 * The stills are portrait phone pictures. Tablets would stretch them and
 * landscape would crop most of the art away, so those show colours and fonts.
 */
export function canShowStills(width: number, height: number) {
  return height > width && width < 600;
}

export function hasStill(themeId: string) {
  return STILLS[themeId] !== undefined;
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
