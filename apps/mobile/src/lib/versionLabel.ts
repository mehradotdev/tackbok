/** The `expo-updates` constants that describe the running bundle. */
export interface RunningUpdate {
  isEnabled: boolean;
  isEmbeddedLaunch: boolean;
  updateId: string | null;
  createdAt: Date | null;
}

const FIRST_STRONG_ISOLATE = '\u2068';
const POP_DIRECTIONAL_ISOLATE = '\u2069';
const LEFT_TO_RIGHT_MARK = '\u200E';
const RIGHT_TO_LEFT_MARK = '\u200F';

/**
 * The Settings version line. The store build's own code shows the native
 * version alone; an OTA update adds its creation date (in the app locale) and
 * the first 7 hex digits of its update ID, which match the start of the
 * per-platform "update ID" that `eas update` and expo.dev show.
 *
 * Each part is isolated so a right-to-left date cannot reorder the version or
 * ID around it, and the leading mark sets the line's direction so the parts
 * read in order: left to right in LTR languages, right to left in RTL ones.
 */
export function formatVersionLabel(
  nativeVersion: string,
  update: RunningUpdate,
  locale: string,
  isRTL: boolean,
): string {
  if (!update.isEnabled || update.isEmbeddedLaunch || !update.updateId) {
    return nativeVersion;
  }
  const shortId = /^[0-9a-f]{7}/i.exec(update.updateId.replace(/-/g, ''))?.[0];
  if (!shortId) return nativeVersion;

  const createdAt = update.createdAt;
  const date =
    createdAt && !Number.isNaN(createdAt.getTime())
      ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(createdAt)
      : null;
  const line = [nativeVersion, date, shortId.toLowerCase()]
    .filter((part) => part !== null)
    .map((part) => `${FIRST_STRONG_ISOLATE}${part}${POP_DIRECTIONAL_ISOLATE}`)
    .join(' · ');
  return `${isRTL ? RIGHT_TO_LEFT_MARK : LEFT_TO_RIGHT_MARK}${line}`;
}
