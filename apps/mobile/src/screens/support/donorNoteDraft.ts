import { create } from 'zustand';
import type { DonorNote } from '~/lib/purchases/donor-note';
import type { SupportPurchaseResult } from '~/lib/purchases/revenue-cat';

const EMPTY: DonorNote = { message: '', email: '' };

/**
 * The donor note being written. It lives in memory only, for the rest of the
 * app session, so closing the sheet or leaving the Support screen by accident
 * doesn't lose it. It is cleared once a donation completes or goes pending,
 * when the note is saved to travel with it.
 */
export const useDonorNoteDraft = create<{
  note: DonorNote;
  /** Merges, so quick edits to both fields can't overwrite each other. */
  setNote: (patch: Partial<DonorNote>) => void;
  clear: () => void;
}>((set) => ({
  note: EMPTY,
  setNote: (patch) => set((state) => ({ note: { ...state.note, ...patch } })),
  clear: () => set({ note: EMPTY }),
}));

/** A completed or pending donation took the note with it; a cancelled one leaves it to try again. */
export function settleDonorNoteDraft(result: SupportPurchaseResult) {
  if (result !== 'cancelled') useDonorNoteDraft.getState().clear();
}
