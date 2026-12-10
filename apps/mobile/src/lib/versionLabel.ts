/** The `expo-updates` constants that describe the running bundle. */
export interface RunningUpdate {
  isEnabled: boolean;
  isEmbeddedLaunch: boolean;
  createdAt: Date | null;
}

const FIRST_STRONG_ISOLATE = '\u2068';
const POP_DIRECTIONAL_ISOLATE = '\u2069';
const LEFT_TO_RIGHT_MARK = '\u200E';
const RIGHT_TO_LEFT_MARK = '\u200F';

/** A short commit from app.config.ts `extra.gitCommit`, `+` when it had local changes. */
const GIT_COMMIT = /^[0-9a-f]{7}\+?$/;

/**
 * The Settings version line: the native version, then (on an OTA launch) the
 * update's creation date in the app locale, then the git commit the running
 * JavaScript was built or published from. The store build's own code shows its
 * build commit; without a commit, the line leaves it out.
 *
 * Each part is isolated so a right-to-left date cannot reorder the version or
 * commit around it, and the leading mark sets the line's direction so the parts
 * read in order: left to right in LTR languages, right to left in RTL ones.
 */
export function formatVersionLabel(
  nativeVersion: string,
  update: RunningUpdate,
  gitCommit: unknown,
  locale: string,
  isRTL: boolean,
): string {
  const isOtaLaunch = update.isEnabled && !update.isEmbeddedLaunch;
  const createdAt = isOtaLaunch ? update.createdAt : null;
  const date =
    createdAt && !Number.isNaN(createdAt.getTime())
      ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(createdAt)
      : null;
  const commit =
    typeof gitCommit === 'string' && GIT_COMMIT.test(gitCommit) ? gitCommit : null;
  if (date === null && commit === null) return nativeVersion;

  const line = [nativeVersion, date, commit]
    .filter((part) => part !== null)
    .map((part) => `${FIRST_STRONG_ISOLATE}${part}${POP_DIRECTIONAL_ISOLATE}`)
    .join(' · ');
  return `${isRTL ? RIGHT_TO_LEFT_MARK : LEFT_TO_RIGHT_MARK}${line}`;
}
