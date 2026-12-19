import { useEffect, useId } from 'react';
import { create } from 'zustand';

/**
 * What covers the theme backdrop right now: sheets, dialogs and modals opened
 * over a screen with an animated backdrop. Their focus doesn't change, so the
 * backdrop would keep animating underneath; on Android every backdrop frame
 * redraws the whole window (#359). Each cover registers under its own key.
 */
export const useBackdropCoverStore = create<{ covers: readonly string[] }>(() => ({
  covers: [],
}));

export function setBackdropCover(key: string, covered: boolean) {
  useBackdropCoverStore.setState(({ covers }) => {
    const has = covers.includes(key);
    if (covered === has) return { covers };
    return { covers: covered ? [...covers, key] : covers.filter((k) => k !== key) };
  });
}

/** Covers the backdrop while `covered` is true and this component is mounted. */
export function useCoverBackdrop(covered: boolean) {
  const key = useId();
  useEffect(() => {
    setBackdropCover(key, covered);
    return () => setBackdropCover(key, false);
  }, [key, covered]);
}

/** Covers the backdrop while mounted. TrueSheet mounts its content only while
 *  presented, so a sheet renders this as its first child. */
export function BackdropCover() {
  useCoverBackdrop(true);
  return null;
}
