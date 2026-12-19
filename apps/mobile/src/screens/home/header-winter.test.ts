/* eslint-disable @typescript-eslint/no-require-imports */
let mockWinter = true;
let mockReduced = false;
jest.mock('./TitleHat', () => ({ useShowsTitleHat: () => mockWinter }));
jest.mock('react-native-reanimated', () => ({ useReducedMotion: () => mockReduced }));

const React = require('react');
const { act, create } = require('react-test-renderer');
const { createSnowCue, useHeaderWinter } = require('./header-winter');

type Winter = { ledge: boolean; snow: boolean };

function Probe({ onValue }: { onValue: (value: Winter) => void }) {
  onValue(useHeaderWinter());
  return null;
}

function readWinter() {
  const onValue = jest.fn();
  let root: ReturnType<typeof create>;
  act(() => {
    root = create(React.createElement(Probe, { onValue }));
  });
  act(() => root!.unmount());
  return onValue.mock.calls.at(-1)?.[0] as Winter;
}

describe('useHeaderWinter', () => {
  afterEach(() => {
    mockWinter = true;
    mockReduced = false;
  });

  test('shows the ledge and the snow in the season', () => {
    expect(readWinter()).toEqual({ ledge: true, snow: true });
  });

  test('keeps the static ledge but no snow under Reduce Motion', () => {
    mockReduced = true;
    expect(readWinter()).toEqual({ ledge: true, snow: false });
  });

  test('shows nothing out of season or with Festive touches off', () => {
    mockWinter = false;
    expect(readWinter()).toEqual({ ledge: false, snow: false });
  });
});

describe('createSnowCue', () => {
  test('snows once after launch, not on every return to Home', () => {
    const cue = createSnowCue();
    expect(cue.take()).toBe(true);
    expect(cue.take()).toBe(false);
    expect(cue.take()).toBe(false);
  });

  test('snows once more after the app was in the background', () => {
    const cue = createSnowCue();
    cue.take();
    cue.arm();
    cue.arm();
    expect(cue.take()).toBe(true);
    expect(cue.take()).toBe(false);
  });
});
