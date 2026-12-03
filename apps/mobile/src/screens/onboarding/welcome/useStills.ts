import { useEffect, useMemo, useRef, useState } from 'react';
import type { SkImage } from 'react-native-skia';
import { GREETING_COUNT } from './show-data';
import { loadStill } from './show-stills';

/**
 * Loads the stills the show needs next (a sliding window, so only three or
 * four decoded pictures are held at once) and the person's own theme, which
 * opens and closes the show. Missing or failed stills draw as plain colour.
 *
 * `wordIndex` is the greeting on screen: -1 before the first, GREETING_COUNT
 * for "Tack" (the last wipe still runs), GREETING_COUNT + 1 once it is done.
 */
export function useStills(
  themeIds: readonly string[],
  wordIndex: number,
  enabled: boolean,
) {
  // The greeting on screen and the next two; only the person's own theme once
  // the last wipe is done.
  const first = Math.max(0, wordIndex);
  const last = wordIndex > GREETING_COUNT ? first : first + 3;
  const wanted = useMemo<string[]>(
    () => (enabled ? [...new Set([themeIds[0]!, ...themeIds.slice(first, last)])] : []),
    [enabled, themeIds, first, last],
  );
  const loaded = useLoadedStills(wanted);
  const ready = !enabled || (themeIds[0]! in loaded && themeIds[1]! in loaded);
  return { loaded, ready };
}

/**
 * Decodes the `wanted` stills and drops the rest. A theme is in the result
 * once its load has finished (null when it has no still or failed).
 */
export function useLoadedStills(wanted: readonly string[]) {
  const [loaded, setLoaded] = useState<Partial<Record<string, SkImage | null>>>({});
  const requested = useRef(new Set<string>());
  const wantedNow = useRef<readonly string[]>([]);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    wantedNow.current = wanted;
    for (const id of wanted) {
      if (requested.current.has(id)) continue;
      requested.current.add(id);
      loadStill(id)
        .catch(() => null)
        .then((image) => {
          if (!mounted.current) return;
          // A load can outlive the window that asked for it; keep it if the
          // show still needs it.
          if (wantedNow.current.includes(id)) {
            setLoaded((prev) => ({ ...prev, [id]: image }));
          } else {
            requested.current.delete(id);
          }
        });
    }
    // Drop pictures the show has moved past.
    setLoaded((prev) => {
      const keys = Object.keys(prev);
      if (keys.every((id) => wanted.includes(id))) return prev;
      for (const id of keys) if (!wanted.includes(id)) requested.current.delete(id);
      return Object.fromEntries(
        Object.entries(prev).filter(([id]) => wanted.includes(id)),
      );
    });
  }, [wanted]);

  return loaded;
}
