import { create } from 'zustand';
import type { DonorNote } from '~/lib/purchases/donor-note';

const EMPTY: DonorNote = { message: '', email: '' };

/**
 * The donor note being written. It lives in memory only, for the rest of the
 * app session, so closing the sheet or leaving the Support screen by accident
 * doesn't lose it. It is cleared once a donation completes or goes pending,
 * when the note is saved to travel with it.
 */
export const useDonorNoteDraft = create<{
  note: DonorNote;
  setNote: (note: DonorNote) => void;
  clear: () => void;
}>((set) => ({
  note: EMPTY,
  setNote: (note) => set({ note }),
  clear: () => set({ note: EMPTY }),
}));
