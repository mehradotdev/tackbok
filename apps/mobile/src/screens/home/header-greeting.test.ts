/* eslint-disable @typescript-eslint/no-require-imports */
let mockFocused = true;
let mockReduced = false;
let mockRTL = false;
const mockListeners = new Set<(state: string) => void>();
let mockSplashActive = false;
let mockSplashFading = false;
// Frames arrive every 16 ms on the fake clock while the callback is active;
// `mockFrameGap` lets a test stall the UI thread by stretching one frame.
let mockFrameGap: number | null = null;
let mockFramesStopped = false;
const mockFrames = jest.fn();
jest.mock('expo-router/react-navigation', () => ({ useIsFocused: () => mockFocused }));
jest.mock('expo-sqlite/kv-store', () => ({
  getItemSync: () => null,
  setItemSync: jest.fn(),
}));
// Off by default so the older tests don't depend on the date CI runs on.
let mockFestive = false;
jest.mock('~/components/ui/text', () => ({ Text: 'Text' }));
jest.mock('./FestiveEffect', () => ({ FestiveEffect: 'FestiveEffect' }));
let mockHeaderSnow = false;
jest.mock('./header-winter', () => ({
  useHeaderWinter: () => ({ ledge: mockHeaderSnow, snow: mockHeaderSnow }),
}));
jest.mock('~/lib/settings', () => ({
  useSettingsStore: (selector: (state: unknown) => unknown) =>
    selector({
      _hasHydrated: true,
      profileName: 'Maya',
      festiveTouchesEnabled: mockFestive,
    }),
}));
jest.mock('~/lib/splash', () => ({
  useSplashUncovered: () => !mockSplashActive || mockSplashFading,
}));
jest.mock('react-native-worklets', () => ({
  scheduleOnRN: (fn: (...args: unknown[]) => void, ...args: unknown[]) => fn(...args),
}));
jest.mock('~/lib/i18n', () => ({
  useTranslation: () => ({ isReady: true, isRTL: mockRTL, t: mockTranslate }),
}));
function mockTranslate(key: string, params?: Record<string, string>) {
  const { en } = require('../../lib/i18n/translations/en');
  return key === 'greeting.withName'
    ? `${params?.greeting}, ${params?.name}`
    : (en[key] ?? key);
}
jest.mock('react-native', () => ({
  View: 'View',
  AppState: {
    currentState: 'active',
    addEventListener: (_: string, listener: (state: string) => void) => {
      mockListeners.add(listener);
      return { remove: () => mockListeners.delete(listener) };
    },
  },
}));
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: 'Animated.View' },
  useAnimatedStyle: () => ({}),
  useReducedMotion: () => mockReduced,
  useSharedValue: (value: number) => require('react').useRef({ value }).current,
  useFrameCallback: (callback: (frame: { timeSincePreviousFrame: number }) => void) => {
    const ref = require('react').useRef(null);
    ref.current ??= {
      interval: null as ReturnType<typeof setInterval> | null,
      callback,
      setActive(active: boolean) {
        if (this.interval) clearInterval(this.interval);
        this.interval = null;
        if (!active) return;
        mockFrames();
        this.interval = setInterval(() => {
          if (mockFramesStopped) return;
          const gap = mockFrameGap ?? 16;
          mockFrameGap = null;
          this.callback({ timeSincePreviousFrame: gap });
        }, 16);
      },
    };
    ref.current.callback = callback;
    return ref.current;
  },
}));

beforeEach(() => {
  jest.resetModules();
  jest.useFakeTimers();
  jest.clearAllMocks();
  mockListeners.clear();
  mockFocused = true;
  mockReduced = false;
  mockHeaderSnow = false;
  mockRTL = false;
  mockFestive = false;
  mockSplashActive = false;
  mockSplashFading = false;
  mockFrameGap = null;
  mockFramesStopped = false;
});

it.each(['טוב שחזרת, Maya Rose!', 'مرحبًا بعودتك، Maya Rose!'])(
  'keeps the entire mixed-direction greeting in a native text paragraph: %s',
  (label) => {
    mockRTL = true;
    const React = require('react');
    const { act, create } = require('react-test-renderer');
    const { HeaderGreeting } = require('./header-greeting');
    const onReady = jest.fn();
    let root: ReturnType<typeof create>;
    act(() => {
      root = create(
        React.createElement(HeaderGreeting, {
          messages: [{ label }],
          onMessageReady: onReady,
          step: 0,
          progress: { value: 0 },
          reducedMotion: false,
        }),
      );
    });
    const texts = root!.root.findAllByType('Text');
    expect(texts).toHaveLength(1);
    expect(texts[0].props.children).toBe(label);
    expect(texts[0].props.numberOfLines).toBe(1);
    expect(texts[0].props.adjustsFontSizeToFit).toBe(true);
    act(() => texts[0].props.onLayout());
    expect(onReady).toHaveBeenCalledWith(0);
    act(() => root!.unmount());
  },
);
afterEach(() => jest.useRealTimers());

function mountGreeting() {
  const React = require('react');
  const { act, create } = require('react-test-renderer');
  const { useHeaderGreeting } = require('./header-greeting');
  let result: ReturnType<typeof import('./header-greeting').useHeaderGreeting>;
  function Probe() {
    const value = useHeaderGreeting(false);
    React.useEffect(() => {
      result = value;
    });
    return null;
  }
  let root: { update: (element: unknown) => void; unmount: () => void };
  act(() => {
    root = create(React.createElement(Probe));
  });
  return {
    get current() {
      return result!;
    },
    tick: (ms: number) => act(() => jest.advanceTimersByTime(ms)),
    layout: (measure = true) =>
      act(() => {
        result!.onLayout();
        if (measure) {
          result!.onMessageReady(0);
          result!.onMessageReady(1);
        }
      }),
    measure: (index: number) => act(() => result!.onMessageReady(index)),
    state: (state: string) =>
      act(() => {
        for (const listener of mockListeners) listener(state);
      }),
    render: () => act(() => root!.update(React.createElement(Probe))),
    unmount: () => act(() => root!.unmount()),
  };
}

it('waits for layout, restores controls, and does not replay on route remount', () => {
  // This assertion expects a daytime emoji, independently of when CI runs.
  jest.setSystemTime(new Date(2026, 10, 3, 12));
  const hook = mountGreeting();
  hook.tick(5000);
  expect(hook.current.greeting).toBeNull();
  expect(hook.current.active).toBe(true);
  hook.layout();
  hook.tick(1);
  expect(hook.current.greeting?.label).toBe('Welcome back, Maya!');
  hook.tick(2090);
  expect(hook.current.greeting?.label).not.toContain('Maya');
  expect(hook.current.greeting?.label).not.toContain('Welcome back');
  expect(hook.current.greeting?.label).toMatch(/! (😊|🙏|😄|😇|🙂|👋|🌻|✨|💛|🌿)$/u);
  hook.tick(4270);
  expect(hook.current.greeting).toBeNull();
  // The UI thread must retain the fully visible final frame during React cleanup.
  expect(hook.current.progress.value).toBe(4270);
  expect(hook.current.active).toBe(false);
  hook.unmount();
  const remount = mountGreeting();
  remount.layout();
  remount.tick(5000);
  expect(remount.current.greeting).toBeNull();
  remount.unmount();
});
it('ends on background without replaying on foreground', () => {
  const hook = mountGreeting();
  hook.layout();
  hook.tick(1);
  hook.state('background');
  expect(hook.current.greeting).toBeNull();
  hook.state('active');
  hook.tick(5000);
  expect(hook.current.greeting).toBeNull();
  hook.unmount();
});
it('ends on navigation and stays ended when Home regains focus', () => {
  const hook = mountGreeting();
  hook.layout();
  hook.tick(1);
  mockFocused = false;
  hook.render();
  expect(hook.current.greeting).toBeNull();
  mockFocused = true;
  hook.render();
  hook.tick(5000);
  expect(hook.current.greeting).toBeNull();
  hook.unmount();
});
it('holds each static greeting for 1.5 seconds with reduced motion', () => {
  mockReduced = true;
  const hook = mountGreeting();
  hook.layout();
  hook.tick(1);
  expect(hook.current.greeting).not.toBeNull();
  expect(mockFrames).not.toHaveBeenCalled();
  hook.tick(1499);
  expect(hook.current.greeting).not.toBeNull();
  hook.tick(1);
  expect(hook.current.greeting?.label).not.toContain('Maya');
  hook.tick(1499);
  expect(hook.current.greeting).not.toBeNull();
  hook.tick(1);
  expect(hook.current.greeting).toBeNull();
  hook.unmount();
});

it('does not spend the reading time while native text measurement is pending', () => {
  const hook = mountGreeting();
  hook.layout(false);
  hook.tick(1);
  hook.tick(1000);
  expect(hook.current.greeting?.label).toBe('Welcome back, Maya!');
  expect(mockFrames).not.toHaveBeenCalled();
  hook.layout();
  expect(mockFrames).toHaveBeenCalled();
  hook.tick(4290);
  expect(hook.current.greeting).toBeNull();
  hook.unmount();
});

it.each([false, true])(
  'restores controls if measurement stalls (partial: %s)',
  (partial) => {
    const hook = mountGreeting();
    hook.layout(false);
    hook.tick(1);
    if (partial) hook.measure(0);
    hook.tick(1499);
    expect(hook.current.active).toBe(true);
    hook.tick(1);
    expect(hook.current.active).toBe(false);
    expect(hook.current.greeting).toBeNull();
    expect(hook.current.progress.value).toBe(4270);
    expect(mockFrames).not.toHaveBeenCalled();
    hook.unmount();
  },
);

it('clears the measurement fallback when unmounted', () => {
  const scheduled = jest.spyOn(global, 'setTimeout');
  const cleared = jest.spyOn(global, 'clearTimeout');
  const hook = mountGreeting();
  hook.layout(false);
  hook.tick(1);
  const fallbackIndex = scheduled.mock.calls.findIndex((call) => call[1] === 1500);
  expect(fallbackIndex).toBeGreaterThanOrEqual(0);
  const fallback = scheduled.mock.results[fallbackIndex].value;
  hook.unmount();
  expect(cleared).toHaveBeenCalledWith(fallback);
  scheduled.mockRestore();
  cleared.mockRestore();
});

it('prepares under the launch animation and plays once it starts fading', () => {
  mockSplashActive = true;
  const hook = mountGreeting();
  hook.layout();
  hook.tick(5000);
  // Ready and measured, but held at its blank first frame.
  expect(hook.current.greeting?.label).toBe('Welcome back, Maya!');
  expect(hook.current.active).toBe(true);
  expect(hook.current.progress.value).toBe(0);
  expect(mockFrames).not.toHaveBeenCalled();
  mockSplashFading = true;
  hook.render();
  expect(mockFrames).toHaveBeenCalled();
  hook.tick(4300);
  expect(hook.current.greeting).toBeNull();
  expect(hook.current.active).toBe(false);
  hook.unmount();
});

it('keeps playing when the launch animation ends after its fade', () => {
  mockSplashActive = true;
  mockSplashFading = true;
  const hook = mountGreeting();
  hook.layout();
  hook.tick(1);
  hook.tick(500);
  const progress = hook.current.progress.value;
  expect(progress).toBeGreaterThan(0);
  mockSplashActive = false;
  hook.render();
  expect(mockFrames).toHaveBeenCalledTimes(1);
  expect(hook.current.progress.value).toBeGreaterThanOrEqual(progress);
  hook.unmount();
});

it('holds the static greetings under the launch animation with reduced motion', () => {
  mockReduced = true;
  mockSplashActive = true;
  const hook = mountGreeting();
  hook.layout();
  hook.tick(5000);
  expect(hook.current.step).toBe(0);
  expect(hook.current.greeting).not.toBeNull();
  mockSplashFading = true;
  hook.render();
  hook.tick(1500);
  expect(hook.current.step).toBe(1);
  hook.tick(1500);
  expect(hook.current.greeting).toBeNull();
  hook.unmount();
});

it('gives slow measurement under the launch animation the full fallback', () => {
  mockSplashActive = true;
  const hook = mountGreeting();
  hook.layout(false);
  hook.tick(5000);
  expect(hook.current.active).toBe(true);
  hook.measure(0);
  hook.measure(1);
  mockSplashFading = true;
  hook.render();
  expect(mockFrames).toHaveBeenCalled();
  expect(hook.current.greeting?.label).toBe('Welcome back, Maya!');
  hook.unmount();
});

it('prepares again if Home is left under the launch animation', () => {
  mockSplashActive = true;
  const hook = mountGreeting();
  hook.layout();
  hook.tick(1);
  mockFocused = false;
  hook.render();
  expect(hook.current.greeting).toBeNull();
  mockFocused = true;
  hook.render();
  hook.tick(1);
  mockSplashFading = true;
  hook.render();
  expect(mockFrames).toHaveBeenCalled();
  expect(hook.current.greeting?.label).toBe('Welcome back, Maya!');
  hook.unmount();
});

it('lets a Home remounted under the launch animation play it', () => {
  mockSplashActive = true;
  const first = mountGreeting();
  first.layout();
  first.tick(1);
  first.unmount();
  const second = mountGreeting();
  second.layout();
  second.tick(1);
  mockSplashFading = true;
  second.render();
  expect(mockFrames).toHaveBeenCalled();
  expect(second.current.greeting?.label).toBe('Welcome back, Maya!');
  second.unmount();
});

it('plays when the launch animation ends without fading (no animation)', () => {
  mockSplashActive = true;
  const hook = mountGreeting();
  hook.layout();
  hook.tick(1);
  expect(mockFrames).not.toHaveBeenCalled();
  mockSplashActive = false;
  hook.render();
  expect(mockFrames).toHaveBeenCalled();
  hook.unmount();
});

it('pauses rather than skips when the UI thread stalls', () => {
  const hook = mountGreeting();
  hook.layout();
  hook.tick(1);
  // One 3 s frame (a backdrop baking its textures) moves the timeline 120 ms.
  mockFrameGap = 3000;
  hook.tick(16);
  expect(hook.current.progress.value).toBeLessThanOrEqual(136);
  expect(hook.current.step).toBe(0);
  hook.tick(1600);
  expect(hook.current.step).toBe(0);
  hook.tick(500);
  expect(hook.current.step).toBe(1);
  expect(hook.current.greeting?.label).not.toContain('Maya');
  hook.tick(2500);
  expect(hook.current.greeting).toBeNull();
  expect(hook.current.active).toBe(false);
  hook.unmount();
});

it('brings the controls back if frames stop arriving', () => {
  const hook = mountGreeting();
  hook.layout();
  hook.tick(1);
  mockFramesStopped = true;
  hook.tick(4270 + 5000 - 1);
  expect(hook.current.active).toBe(true);
  hook.tick(1);
  expect(hook.current.active).toBe(false);
  hook.unmount();
});

describe('festive greetings', () => {
  beforeEach(() => {
    mockFestive = true;
  });
  const secondMessage = (date: Date) => {
    jest.setSystemTime(date);
    const hook = mountGreeting();
    hook.layout();
    hook.tick(1);
    const label = hook.current.messages?.[1].label;
    const effect = hook.current.effect;
    hook.unmount();
    return { label, effect };
  };

  it('replaces the greeting on a special day and plays its decoration', () => {
    expect(secondMessage(new Date(2026, 11, 25, 9))).toEqual({
      label: 'Merry Christmas! 🎁',
      effect: 'snow',
    });
  });

  it('uses seasonal emojis on other days of the season', () => {
    const { label, effect } = secondMessage(new Date(2026, 11, 10, 12));
    const { SEASONAL_EVENTS } = require('~/lib/seasonal/events');
    expect(SEASONAL_EVENTS[0].emojis).toContain(label?.split(' ').at(-1));
    expect(effect).toBeNull();
  });

  it('turns everything off with Festive touches', () => {
    mockFestive = false;
    const { label, effect } = secondMessage(new Date(2026, 11, 25, 9));
    expect(label).not.toContain('Christmas');
    expect(effect).toBeNull();
  });

  it('shows the decoration only when motion is allowed', () => {
    const React = require('react');
    const { act, create } = require('react-test-renderer');
    const { HeaderGreeting } = require('./header-greeting');
    const props = {
      messages: [{ label: 'a' }, { label: 'Merry Christmas! 🎁' }],
      onMessageReady: jest.fn(),
      step: 1,
      effect: 'snow',
      progress: { value: 0 },
    };
    let root: ReturnType<typeof create>;
    act(() => {
      root = create(
        React.createElement(HeaderGreeting, { ...props, reducedMotion: false }),
      );
    });
    expect(root!.root.findAllByType('FestiveEffect')).toHaveLength(1);
    act(() =>
      root!.update(
        React.createElement(HeaderGreeting, { ...props, reducedMotion: true }),
      ),
    );
    expect(root!.root.findAllByType('FestiveEffect')).toHaveLength(0);
    act(() => root!.unmount());
  });

  it('leaves the snow burst to the falling header snow, but keeps sparkles', () => {
    mockHeaderSnow = true;
    const React = require('react');
    const { act, create } = require('react-test-renderer');
    const { HeaderGreeting } = require('./header-greeting');
    const props = {
      messages: [{ label: 'a' }, { label: 'Merry Christmas! 🎁' }],
      onMessageReady: jest.fn(),
      step: 1,
      effect: 'snow',
      progress: { value: 0 },
      reducedMotion: false,
    };
    let root: ReturnType<typeof create>;
    act(() => {
      root = create(React.createElement(HeaderGreeting, props));
    });
    expect(root!.root.findAllByType('FestiveEffect')).toHaveLength(0);
    act(() =>
      root!.update(React.createElement(HeaderGreeting, { ...props, effect: 'sparkle' })),
    );
    expect(root!.root.findAllByType('FestiveEffect')).toHaveLength(1);
    act(() => root!.unmount());
  });
});
