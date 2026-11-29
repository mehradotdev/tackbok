import { settleDonorNoteDraft, useDonorNoteDraft } from './donorNoteDraft';

const draft = () => useDonorNoteDraft.getState().note;

beforeEach(() => useDonorNoteDraft.getState().clear());

test('merges edits to either field', () => {
  useDonorNoteDraft.getState().setNote({ message: 'Thanks' });
  useDonorNoteDraft.getState().setNote({ email: 'a@b.co' });
  expect(draft()).toEqual({ message: 'Thanks', email: 'a@b.co' });
});

test('keeps the draft when the store purchase is cancelled', () => {
  useDonorNoteDraft.getState().setNote({ message: 'Thanks' });
  settleDonorNoteDraft('cancelled');
  expect(draft().message).toBe('Thanks');
});

test.each(['completed', 'pending'] as const)(
  'clears the draft once a donation is %s',
  (result) => {
    useDonorNoteDraft.getState().setNote({ message: 'Thanks', email: 'a@b.co' });
    settleDonorNoteDraft(result);
    expect(draft()).toEqual({ message: '', email: '' });
  },
);
