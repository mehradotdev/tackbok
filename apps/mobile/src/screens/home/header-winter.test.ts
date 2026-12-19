/* eslint-disable @typescript-eslint/no-require-imports */
let mockWinter = true;
let mockReduced = false;
jest.mock('./TitleHat', () => ({ useShowsTitleHat: () => mockWinter }));
jest.mock('react-native-reanimated', () => ({ useReducedMotion: () => mockReduced }));

const React = require('react');
const { act, create } = require('react-test-renderer');
const { createSnowCue, SNOW_AWAY_MS, useHeaderWinter } = require('./header-winter');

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
  let clock = 0;
  const now = () => clock;
  beforeEach(() => {
    clock = 0;
  });

  test('snows once after launch, not on every return to Home', () => {
    const cue = createSnowCue(now);
    expect(cue.take()).toBe(true);
    expect(cue.take()).toBe(false);
    expect(cue.take()).toBe(false);
  });

  test('snows once more after the app was away long enough', () => {
    const cue = createSnowCue(now);
    cue.take();
    cue.left(false);
    clock += SNOW_AWAY_MS;
    cue.returned();
    expect(cue.take()).toBe(true);
    expect(cue.take()).toBe(false);
  });

  test('measures the trip at the return, whichever of returned and take runs first', () => {
    const cue = createSnowCue(now);
    cue.take();
    cue.left(false);
    clock += SNOW_AWAY_MS;
    expect(cue.take()).toBe(true);
    cue.returned();
    expect(cue.take()).toBe(false);
  });

  test('keeps the time away from a later visit to Home', () => {
    const cue = createSnowCue(now);
    cue.take();
    cue.left(false);
    clock += 5_000;
    // Back in the editor; Home only shows a minute later.
    cue.returned();
    clock += 60_000;
    expect(cue.take()).toBe(false);
  });

  test('stays quiet after a short trip, such as a share sheet or a picker', () => {
    const cue = createSnowCue(now);
    cue.take();
    cue.left(false);
    clock += SNOW_AWAY_MS - 1;
    cue.returned();
    expect(cue.take()).toBe(false);
  });

  test('ignores time away in a sign-in or purchase flow', () => {
    const cue = createSnowCue(now);
    cue.take();
    cue.left(true);
    clock += 120_000;
    cue.returned();
    expect(cue.take()).toBe(false);
  });

  test('counts from the first background of a trip', () => {
    const cue = createSnowCue(now);
    cue.take();
    cue.left(false);
    clock += 20_000;
    cue.left(false);
    clock += 10_000;
    cue.returned();
    expect(cue.take()).toBe(true);
  });
});
