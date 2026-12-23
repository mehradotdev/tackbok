/* eslint-disable @typescript-eslint/no-require-imports */
import type { ReactTestInstance } from 'react-test-renderer';
jest.mock('react-native', () => ({
  ActivityIndicator: 'ActivityIndicator',
  Modal: 'Modal',
  Platform: { OS: 'ios' },
  StyleSheet: { create: <T,>(styles: T) => styles, absoluteFill: {} },
  TouchableWithoutFeedback: 'TouchableWithoutFeedback',
  View: 'View',
  useWindowDimensions: () => ({ fontScale: mockFontScale }),
}));
let mockFontScale = 1;
jest.mock('~/lib/i18n', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock('~/components/primitives/portal', () => ({ Portal: 'Portal' }));
jest.mock('react-native-screens', () => ({ FullWindowOverlay: 'FullWindowOverlay' }));
jest.mock('react-native-reanimated', () => {
  // Layout animation builders chain (`FadeInDown.springify().damping(30)…`).
  const builder: unknown = new Proxy(() => builder, { get: () => builder });
  return {
    __esModule: true,
    default: { View: 'Animated.View' },
    FadeInDown: builder,
    FadeOutDown: builder,
    FadeInUp: builder,
    FadeOutUp: builder,
    LinearTransition: builder,
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => false,
    useSharedValue: (value: unknown) => ({ value }),
    // Ends at once; `mockTimingFinished` false plays an interrupted animation.
    withTiming: (
      value: unknown,
      _config: unknown,
      done?: (finished: boolean) => void,
    ) => {
      done?.(mockTimingFinished);
      return value;
    },
  };
});
let mockTimingFinished = true;
type PanHandlers = Record<string, (...args: unknown[]) => void>;
const mockPans: PanHandlers[] = [];
jest.mock('react-native-gesture-handler', () => ({
  Gesture: {
    // Chainable like RNGH's builder; keeps the callbacks so tests can call them.
    Pan: () => {
      const handlers: PanHandlers = {};
      mockPans.push(handlers);
      const pan: unknown = new Proxy(
        {},
        {
          get: (_target, name: string) => (callback: (...args: unknown[]) => void) => {
            if (name.startsWith('on')) handlers[name] = callback;
            return pan;
          },
        },
      );
      return pan;
    },
  },
  GestureDetector: 'GestureDetector',
  GestureHandlerRootView: 'GestureHandlerRootView',
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('lucide-react-native', () => ({
  AlertTriangle: 'AlertTriangle',
  Check: 'Check',
  Info: 'Info',
  X: 'X',
}));
jest.mock('~/components/ui/icon', () => ({ Icon: 'Icon' }));
jest.mock('~/components/ui/text', () => ({ Text: 'Text' }));
jest.mock('~/components/primitives/toast', () => ({
  Root: 'Root',
  Title: 'Title',
  Description: 'Description',
  Action: 'Action',
  Close: 'Close',
}));
jest.mock('react-native-worklets', () => ({
  scheduleOnRN: (fn: (...args: unknown[]) => void, ...args: unknown[]) => fn(...args),
}));

type ToastModule = typeof import('./toast');
let toast: ToastModule['toast'];
let shouldSwipeDismiss: ToastModule['shouldSwipeDismiss'];
let store: ToastModule['useToastStore'];

beforeEach(() => {
  mockTimingFinished = true;
  mockFontScale = 1;
  mockPans.length = 0;
  jest.resetModules();
  jest.useFakeTimers();
  ({ toast, shouldSwipeDismiss, useToastStore: store } = require('./toast'));
});
afterEach(() => jest.useRealTimers());

const ids = () => store.getState().toasts.map((t) => t.id);

describe('auto-dismiss while a finger is on the toast', () => {
  it('holds the timer and resumes with the time that was left', () => {
    const id = toast('Saved', { duration: 4000 });
    jest.advanceTimersByTime(3000);
    store.getState().pause(id);
    jest.advanceTimersByTime(10000);
    expect(ids()).toEqual([id]);
    store.getState().resume(id);
    jest.advanceTimersByTime(999);
    expect(ids()).toEqual([id]);
    jest.advanceTimersByTime(1);
    expect(ids()).toEqual([]);
  });

  it('gives at least a second after release', () => {
    const id = toast('Saved', { duration: 4000 });
    jest.advanceTimersByTime(3900);
    store.getState().pause(id);
    store.getState().resume(id);
    jest.advanceTimersByTime(999);
    expect(ids()).toEqual([id]);
    jest.advanceTimersByTime(1);
    expect(ids()).toEqual([]);
  });

  it('keeps the rest of a longer timer', () => {
    const id = toast('Saved', { duration: 4000 });
    jest.advanceTimersByTime(1000);
    store.getState().pause(id);
    store.getState().resume(id);
    jest.advanceTimersByTime(2999);
    expect(ids()).toEqual([id]);
    jest.advanceTimersByTime(1);
    expect(ids()).toEqual([]);
  });

  it('starts an updated duration on release', () => {
    const id = toast.loading('Working');
    store.getState().pause(id);
    store.getState().update(id, { type: 'success', duration: 4000 });
    jest.advanceTimersByTime(10000);
    expect(ids()).toEqual([id]);
    store.getState().resume(id);
    jest.advanceTimersByTime(4000);
    expect(ids()).toEqual([]);
  });

  it('leaves a loading toast up after release', () => {
    const id = toast.loading('Working');
    store.getState().pause(id);
    store.getState().resume(id);
    jest.advanceTimersByTime(60000);
    expect(ids()).toEqual([id]);
  });

  it('ignores release after the toast was dismissed', () => {
    const id = toast('Saved', { duration: 4000 });
    store.getState().pause(id);
    store.getState().dismiss(id);
    store.getState().resume(id);
    expect(ids()).toEqual([]);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('ignores an update to a toast that is gone', () => {
    const id = toast.loading('Exporting');
    store.getState().dismiss(id);
    store.getState().update(id, { type: 'success', duration: 4000 });
    expect(ids()).toEqual([]);
    expect(jest.getTimerCount()).toBe(0);
  });
});

describe('swipe threshold', () => {
  it('throws the toast past a third of its width', () => {
    expect(shouldSwipeDismiss(121, 0, 360)).toBe(true);
    expect(shouldSwipeDismiss(-121, 0, 360)).toBe(true);
    expect(shouldSwipeDismiss(100, 0, 360)).toBe(false);
    // Exactly a third is not past it.
    expect(shouldSwipeDismiss(120, 0, 360)).toBe(false);
  });

  it('needs a flick before the toast has been measured', () => {
    expect(shouldSwipeDismiss(5, 0, 0)).toBe(false);
    expect(shouldSwipeDismiss(5, 1200, 0)).toBe(true);
  });

  it('throws on a fast flick in the drag direction only', () => {
    expect(shouldSwipeDismiss(30, 1200, 360)).toBe(true);
    expect(shouldSwipeDismiss(-30, -1200, 360)).toBe(true);
    // Flicked back toward the start: spring back.
    expect(shouldSwipeDismiss(60, -1200, 360)).toBe(false);
    expect(shouldSwipeDismiss(30, 500, 360)).toBe(false);
  });
});

describe('swiping a toast', () => {
  // The latest Pan built for the toast on screen.
  const renderToast = () => {
    const React = require('react');
    const { act, create } = require('react-test-renderer');
    const { Toaster } = require('./toast');
    const id = toast('Saved', { duration: 4000 });
    let renderer: { unmount(): void } | undefined;
    act(() => {
      renderer = create(React.createElement(Toaster));
    });
    const pan = mockPans[mockPans.length - 1]!;
    // Handlers that change the store re-render the Toaster.
    const inAct = (fn: () => void) => act(fn);
    return { id, pan, inAct, unmount: () => act(() => renderer?.unmount()) };
  };

  it('holds the timer during a drag that springs back', () => {
    const { id, pan, inAct, unmount } = renderToast();
    pan.onBegin!();
    pan.onUpdate!({ translationX: 10 });
    jest.advanceTimersByTime(10000);
    expect(ids()).toEqual([id]);
    pan.onEnd!({ translationX: 0, velocityX: 0 }, true);
    pan.onFinalize!();
    jest.advanceTimersByTime(3999);
    expect(ids()).toEqual([id]);
    inAct(() => jest.advanceTimersByTime(1));
    expect(ids()).toEqual([]);
    unmount();
  });

  it('does not dismiss when the system cancels the gesture', () => {
    const { id, pan, unmount } = renderToast();
    pan.onBegin!();
    pan.onEnd!({ translationX: 500, velocityX: 2000 }, false);
    pan.onFinalize!();
    expect(ids()).toEqual([id]);
    unmount();
  });

  it('dismisses a thrown toast even if its fly-off is interrupted', () => {
    mockTimingFinished = false;
    const { pan, inAct, unmount } = renderToast();
    pan.onBegin!();
    inAct(() => pan.onEnd!({ translationX: 500, velocityX: 2000 }, true));
    pan.onFinalize!();
    expect(ids()).toEqual([]);
    unmount();
  });
});

describe('action button at large text sizes', () => {
  // The Action and whether it sits beside the text (a child of Root) or under it.
  const renderActionToast = () => {
    const React = require('react');
    const { act, create } = require('react-test-renderer');
    const { Toaster } = require('./toast');
    toast.info('Update downloaded', { action: { label: 'Restart', onPress: () => {} } });
    let renderer: { root: ReactTestInstance; unmount(): void } | undefined;
    act(() => {
      renderer = create(React.createElement(Toaster));
    });
    const action = renderer!.root.find((node) => (node.type as unknown) === 'Action');
    const besideText = (action.parent?.type as unknown) === 'Root';
    const className: string = action.props.className;
    const wrapperClassName: string | undefined = besideText
      ? undefined
      : action.parent?.props.className;
    act(() => renderer!.unmount());
    return { besideText, className, wrapperClassName };
  };

  it('keeps the action beside the text up to the cap', () => {
    const { stacksToastAction } = require('./toast');
    expect(stacksToastAction(1)).toBe(false);
    // As Android reports them (float32): "Default+1" and "Large".
    expect(stacksToastAction(Math.fround(1.15))).toBe(false);
    expect(stacksToastAction(Math.fround(1.3))).toBe(true);
    expect(renderActionToast()).toMatchObject({
      besideText: true,
      className: expect.stringContaining('ms-3'),
    });
  });

  it('puts the action under the text at large text sizes', () => {
    mockFontScale = 3.1;
    const { besideText, wrapperClassName } = renderActionToast();
    expect(besideText).toBe(false);
    expect(wrapperClassName).toContain('ps-8');
  });
});
