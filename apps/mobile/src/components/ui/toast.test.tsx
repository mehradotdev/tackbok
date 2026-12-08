/* eslint-disable @typescript-eslint/no-require-imports */
jest.mock('react-native', () => ({
  ActivityIndicator: 'ActivityIndicator',
  Modal: 'Modal',
  Platform: { OS: 'ios' },
  StyleSheet: { create: <T,>(styles: T) => styles, absoluteFill: {} },
  TouchableWithoutFeedback: 'TouchableWithoutFeedback',
  View: 'View',
}));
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
    withTiming: (value: unknown) => value,
  };
});
jest.mock('react-native-gesture-handler', () => ({
  Gesture: {},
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
jest.mock('react-native-worklets', () => ({
  scheduleOnRN: (fn: (...args: unknown[]) => void, ...args: unknown[]) => fn(...args),
}));

type ToastModule = typeof import('./toast');
let toast: ToastModule['toast'];
let shouldSwipeDismiss: ToastModule['shouldSwipeDismiss'];
let store: ToastModule['useToastStore'];

beforeEach(() => {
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
    const other = toast('Next', { duration: 4000 });
    jest.advanceTimersByTime(4000);
    expect(ids()).not.toContain(other);
  });
});

describe('swipe threshold', () => {
  it('throws the toast past a third of its width', () => {
    expect(shouldSwipeDismiss(121, 0, 360)).toBe(true);
    expect(shouldSwipeDismiss(-121, 0, 360)).toBe(true);
    expect(shouldSwipeDismiss(100, 0, 360)).toBe(false);
  });

  it('throws on a fast flick in the drag direction only', () => {
    expect(shouldSwipeDismiss(30, 1200, 360)).toBe(true);
    expect(shouldSwipeDismiss(-30, -1200, 360)).toBe(true);
    // Flicked back toward the start: spring back.
    expect(shouldSwipeDismiss(60, -1200, 360)).toBe(false);
    expect(shouldSwipeDismiss(30, 500, 360)).toBe(false);
  });
});
