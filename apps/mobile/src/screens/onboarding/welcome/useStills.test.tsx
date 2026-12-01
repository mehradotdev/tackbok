import React, { useEffect } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { useStills } from './useStills';

jest.mock('uniwind', () => ({ Uniwind: {} }));

// Each load waits until the test resolves it, standing in for a slow decode.
const mockPending = new Map<string, (image: unknown) => void>();
jest.mock('./show-stills', () => ({
  loadStill: (id: string) =>
    new Promise((resolve) => {
      mockPending.set(id, resolve);
    }),
}));

// The person's theme opens and closes the show; six showcase themes between.
const THEMES = [
  'denise',
  'bea',
  'higa',
  'lavender',
  'poonam',
  'kristen',
  'camino',
  'denise',
];

let result: ReturnType<typeof useStills>;
const capture = (value: typeof result) => {
  result = value;
};
function Probe({ wordIndex }: { wordIndex: number }) {
  const value = useStills(THEMES, wordIndex, true);
  useEffect(() => capture(value));
  return null;
}

async function resolveLoad(id: string) {
  await act(async () => {
    mockPending.get(id)!(`image:${id}`);
    await Promise.resolve();
  });
}

let renderer: ReactTestRenderer | undefined;
async function render(wordIndex: number) {
  await act(async () => {
    if (renderer) renderer.update(<Probe wordIndex={wordIndex} />);
    else renderer = create(<Probe wordIndex={wordIndex} />);
  });
}

beforeEach(() => {
  mockPending.clear();
  renderer = undefined;
});

test('a still that finishes decoding after the window moved on is kept', async () => {
  await render(-1);
  await resolveLoad('denise');
  await resolveLoad('bea');
  expect(result.ready).toBe(true);

  // "higa" is still decoding when the next greeting moves the window.
  await render(1);
  await resolveLoad('higa');
  expect(result.loaded.higa).toBe('image:higa');
});

test('the last showcase still stays until the final wipe is done', async () => {
  await render(5);
  for (const id of ['denise', 'kristen', 'camino']) await resolveLoad(id);

  // "Tack" is up but the circle is still opening over the last still.
  await render(6);
  expect(result.loaded.camino).toBe('image:camino');

  // Wipe done: only the person's own theme is held.
  await render(7);
  expect(Object.keys(result.loaded)).toEqual(['denise']);
});
