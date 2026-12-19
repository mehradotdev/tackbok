/* eslint-disable @typescript-eslint/no-require-imports */
let mockWinter = true;
let mockReduced = false;
jest.mock('./TitleHat', () => ({ useShowsTitleHat: () => mockWinter }));
jest.mock('react-native-reanimated', () => ({ useReducedMotion: () => mockReduced }));

const React = require('react');
const { act, create } = require('react-test-renderer');
const { AppState } = require('react-native');
const {
  createSnowCue,
  snowCue,
  useHeaderWinter,
  useSnowOnReturn,
} = require('./header-winter');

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
  test('snows once after launch, then once each time it is armed again', () => {
    const cue = createSnowCue();
    expect(cue.take()).toBe(true);
    expect(cue.take()).toBe(false);
    cue.arm();
    cue.arm();
    expect(cue.take()).toBe(true);
    expect(cue.take()).toBe(false);
  });
});

describe('useSnowOnReturn', () => {
  let appStateListener: ((state: string) => void) | null = null;
  let root: ReturnType<typeof create>;

  function SnowOnReturn({ focused }: { focused: boolean }) {
    useSnowOnReturn(focused);
    return null;
  }
  const render = (focused: boolean) =>
    act(() => root!.update(React.createElement(SnowOnReturn, { focused })));

  beforeEach(() => {
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
      appStateListener = listener as (state: string) => void;
      return { remove: jest.fn() } as never;
    });
    act(() => {
      root = create(React.createElement(SnowOnReturn, { focused: true }));
    });
    snowCue.take();
  });

  afterEach(() => {
    act(() => root!.unmount());
    jest.restoreAllMocks();
  });

  test('snows again when Home comes back from another screen', () => {
    render(true);
    expect(snowCue.take()).toBe(false);
    render(false);
    render(true);
    expect(snowCue.take()).toBe(true);
    expect(snowCue.take()).toBe(false);
  });

  test('snows again whenever the app was not active, however briefly', () => {
    appStateListener!('active');
    expect(snowCue.take()).toBe(false);
    // An iOS permission dialog or purchase sheet only makes the app inactive.
    appStateListener!('inactive');
    appStateListener!('active');
    expect(snowCue.take()).toBe(true);
    appStateListener!('background');
    appStateListener!('active');
    expect(snowCue.take()).toBe(true);
    expect(snowCue.take()).toBe(false);
  });
});
