import React, { StrictMode, useEffect, type ReactElement } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { FREE_DELAY_MS, useBakedTexture } from './useBakedTexture';

type Texture = ReturnType<typeof useBakedTexture>;
type Image = { name: string; dispose: jest.Mock };

let mockGpu = { isAvailable: true };
const mockEvents: string[] = [];
const mockSurface = jest.fn();
let mockPictures: ((picture: string | Promise<never>) => void)[] = [];
jest.mock('react-native-skia', () => ({
  drawAsPicture: () =>
    new Promise((resolve) => {
      mockPictures.push(resolve);
    }),
  Skia: { Surface: { MakeOffscreen: (...size: number[]) => mockSurface(...size) } },
  useGpu: () => mockGpu,
}));
jest.mock('react-native-reanimated', () => ({
  useSharedValue: (initial: unknown) => {
    const { useState } = jest.requireActual<typeof React>('react');
    return useState(() => ({ value: initial }))[0];
  },
}));
jest.mock('react-native-worklets', () => ({
  scheduleOnUI: (worklet: (...args: unknown[]) => void, ...args: unknown[]) =>
    worklet(...args),
}));

/** An offscreen surface whose snapshot is an image named after its picture. */
function surface() {
  let name = '';
  return {
    getCanvas: () => ({ drawPicture: (picture: string) => (name = picture) }),
    flush: () => {},
    makeImageSnapshot: (): Image => ({
      name,
      // A texture still shown must never be freed.
      dispose: jest.fn(() =>
        mockEvents.push(`free ${name}${shown() === name ? ' (in use)' : ''}`),
      ),
    }),
    dispose: () => mockEvents.push(`free surface of ${name}`),
  };
}

let texture: Texture;
const keep = (made: Texture) => {
  texture = made;
};
function Scene({ element, width = 10 }: { element: ReactElement; width?: number }) {
  const made = useBakedTexture(element, width, 20);
  useEffect(() => keep(made), [made]);
  return null;
}
const shown = () => (texture.value as unknown as Image | null)?.name ?? null;

/** Finishes the oldest pending recording. */
const finish = (picture: string) => act(async () => mockPictures.shift()!(picture));
let renderer: ReactTestRenderer;
const render = (scene: ReactElement) =>
  act(async () => {
    if (renderer) renderer.update(scene);
    else renderer = create(scene);
  });
const wait = (ms: number) => act(async () => jest.advanceTimersByTime(ms));

const first = <Scene element={<a />} />;

beforeEach(() => {
  jest.useFakeTimers();
  mockGpu = { isAvailable: true };
  mockEvents.length = 0;
  mockPictures = [];
  mockSurface.mockReset().mockImplementation(surface);
  renderer = undefined as unknown as ReactTestRenderer;
});
afterEach(() => jest.useRealTimers());

it('draws the element at the size asked for and frees the surface at once', async () => {
  await render(first);
  expect(shown()).toBeNull();
  await finish('one');
  expect(mockSurface).toHaveBeenCalledWith(10, 20);
  expect(shown()).toBe('one');
  expect(mockEvents).toEqual(['free surface of one']);
});

it('frees the texture after the unmount, once the canvas has let go of it', async () => {
  await render(first);
  await finish('one');
  await act(async () => renderer.unmount());
  await wait(FREE_DELAY_MS - 1);
  expect(shown()).toBe('one');
  await wait(1);
  expect(shown()).toBeNull();
  expect(mockEvents).toEqual(['free surface of one', 'free one']);
});

it('makes no texture when it unmounts before the picture is ready', async () => {
  await render(first);
  await act(async () => renderer.unmount());
  await finish('late');
  await wait(FREE_DELAY_MS);
  expect(mockSurface).not.toHaveBeenCalled();
});

it('shows the old texture until the new one is ready, then frees it', async () => {
  await render(first);
  await finish('one');
  await render(<Scene element={<b />} width={30} />);
  expect(shown()).toBe('one');
  await finish('two');
  expect(mockSurface).toHaveBeenLastCalledWith(30, 20);
  expect(shown()).toBe('two');
  expect(mockEvents).toEqual(['free surface of one', 'free one', 'free surface of two']);
});

it('drops a recording that a newer one has overtaken', async () => {
  await render(first);
  await render(<Scene element={<b />} />);
  await finish('stale');
  expect(shown()).toBeNull();
  await finish('two');
  expect(shown()).toBe('two');
});

it('keeps the texture when effects run again on the same instance', async () => {
  // Strict Mode unmounts and remounts the effects once.
  await render(<StrictMode>{first}</StrictMode>);
  await finish('dropped');
  await finish('one');
  await wait(FREE_DELAY_MS * 2);
  expect(shown()).toBe('one');
});

it('never touches the GPU on a phone without one, and draws if it comes back', async () => {
  const scene = <a />;
  mockGpu = { isAvailable: false };
  await render(<Scene element={scene} />);
  expect(mockPictures).toHaveLength(0);
  expect(mockSurface).not.toHaveBeenCalled();
  expect(shown()).toBeNull();
  mockGpu = { isAvailable: true };
  await render(<Scene element={scene} />);
  await finish('one');
  expect(shown()).toBe('one');
});

it('draws again on the GPU device that replaces a lost one', async () => {
  const scene = <a />;
  await render(<Scene element={scene} />);
  await finish('one');
  await render(<Scene element={scene} />);
  expect(mockPictures).toHaveLength(0);
  mockGpu = { isAvailable: true };
  await render(<Scene element={scene} />);
  await finish('one again');
  expect(shown()).toBe('one again');
});

it.each([
  ['returns null', () => null],
  [
    'throws',
    () => {
      throw new Error('no GPU');
    },
  ],
])('keeps what it shows when the offscreen surface %s', async (_, fail) => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  await render(first);
  await finish('one');
  mockSurface.mockImplementation(fail);
  await render(<Scene element={<b />} />);
  await finish('two');
  expect(shown()).toBe('one');
  expect(mockEvents).not.toContain('free one');
  warn.mockRestore();
});

it('keeps what it shows when the recording fails', async () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  await render(first);
  await finish('one');
  await render(<Scene element={<b />} />);
  await act(async () => mockPictures.shift()!(Promise.reject(new Error('no'))));
  expect(shown()).toBe('one');
  expect(warn).toHaveBeenCalled();
  warn.mockRestore();
});

it('gives each scene its own texture, so popping one leaves the other', async () => {
  await render(first);
  await finish('home');
  const home = texture;
  let pushed!: ReactTestRenderer;
  await act(async () => {
    pushed = create(<Scene element={<b />} />);
  });
  await finish('pushed');
  await act(async () => pushed.unmount());
  await wait(FREE_DELAY_MS);
  expect((home.value as unknown as Image).name).toBe('home');
  expect(mockEvents).toContain('free pushed');
  expect(mockEvents).not.toContain('free home');
});
