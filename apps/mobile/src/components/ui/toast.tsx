import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  Platform,
  View,
  Modal,
  TouchableWithoutFeedback,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { FullWindowOverlay as RNFullWindowOverlay } from 'react-native-screens';
import Animated, {
  FadeInDown,
  FadeOutDown,
  FadeInUp,
  FadeOutUp,
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AlertTriangle, Check, Info, X, type LucideIcon } from 'lucide-react-native';
import { create } from 'zustand';
import { cn } from 'tailwind-variants';
import { useTranslation } from '~/lib/i18n';
import { Text } from '~/components/ui/text';
import { Icon } from '~/components/ui/icon';
import { Portal } from '~/components/primitives/portal';
import * as ToastPrimitive from '~/components/primitives/toast';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

// `loading` shows a native spinner, which keeps turning while JS is busy.
type ToastType = 'default' | 'success' | 'error' | 'info' | 'warning' | 'loading';
type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

type ToastData = {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
  duration?: number;
  /**
   * Set it to `true` when rendering toasts from within modal-like components (such as TrueSheet).
   * This forces the toast to render inside a React Native `<Modal>` on Android, lifting
   * it above native overlays (e.g., CoordinatorLayout) so it isn't hidden beneath the sheet.
   */
  useModal?: boolean;
  /**
   * Optional actionable button rendered inside the toast (e.g., an "Undo" operation).
   */
  action?: {
    label: string;
    onPress: () => void;
  };
};

// Map type to icon
const TOAST_ICONS: Record<
  Exclude<ToastType, 'loading'>,
  { icon: LucideIcon; className: string }
> = {
  success: { icon: Check, className: 'text-green-500 size-5 stroke-[1.5px]' },
  error: { icon: AlertTriangle, className: 'text-destructive size-5 stroke-[1.5px]' },
  warning: { icon: AlertTriangle, className: 'text-amber-500 size-5 stroke-[1.5px]' },
  info: { icon: Info, className: 'text-blue-500 size-5 stroke-[1.5px]' },
  default: { icon: Info, className: 'text-foreground size-5 stroke-[1.5px]' },
};

interface ToastState {
  toasts: ToastData[];
  config: {
    limit: number;
    duration: number;
  };
  add: (data: Omit<ToastData, 'id'>) => string;
  update: (id: string, data: Partial<Omit<ToastData, 'id'>>) => void;
  dismiss: (id: string) => void;
  /** Holds the auto-dismiss timer while a finger is on the toast. */
  pause: (id: string) => void;
  /** Restarts it with the time that was left. */
  resume: (id: string) => void;
  setConfig: (config: Partial<ToastState['config']>) => void;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

const toastTimers = new Map<string, ReturnType<typeof setTimeout>>();
/** When each running timer fires (`Date.now()` ms). */
const toastDeadlines = new Map<string, number>();
/** Time left on paused timers. */
const pausedToasts = new Map<string, number>();
/** A toast never vanishes the instant a finger lifts. */
const MIN_RESUME_MS = 1000;

function clearToastTimer(id: string) {
  const timer = toastTimers.get(id);
  if (timer) clearTimeout(timer);
  toastTimers.delete(id);
  toastDeadlines.delete(id);
  pausedToasts.delete(id);
}

function startToastTimer(id: string, duration: number) {
  clearToastTimer(id);
  if (duration === Infinity) return;
  toastTimers.set(
    id,
    setTimeout(() => useToastStore.getState().dismiss(id), duration),
  );
  toastDeadlines.set(id, Date.now() + duration);
}

const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  config: {
    limit: 3, // Default limit
    duration: 4000,
  },

  setConfig: (newConfig) =>
    set((state) => ({
      config: { ...state.config, ...newConfig },
    })),

  add: (data) => {
    const { config, toasts } = get();
    const id = Math.random().toString(36).substring(7);
    const duration = data.duration ?? config.duration;

    // Add to store and enforce limit
    // We append new toasts to the end. The UI determines render order.
    const newToasts = [...toasts, { ...data, id, duration }];

    // If we exceed limit, remove the oldest (first in array)
    if (newToasts.length > config.limit) {
      // Clear timer for the dismissed toast
      clearToastTimer(newToasts[0].id);
      newToasts.shift();
    }

    set({ toasts: newToasts });
    startToastTimer(id, duration);

    return id;
  },

  update: (id, data) => {
    // Already gone (swiped away mid-work, say): nothing to time.
    if (!get().toasts.some((t) => t.id === id)) return;
    if (data.duration !== undefined) {
      if (pausedToasts.has(id)) {
        // Still held: the new duration starts when the finger lifts.
        clearToastTimer(id);
        pausedToasts.set(id, data.duration);
      } else {
        startToastTimer(id, data.duration);
      }
    }

    set((state) => ({
      toasts: state.toasts.map((t) => (t.id === id ? { ...t, ...data } : t)),
    }));
  },

  dismiss: (id) => {
    clearToastTimer(id);

    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  pause: (id) => {
    if (pausedToasts.has(id) || !get().toasts.some((t) => t.id === id)) return;
    const deadline = toastDeadlines.get(id);
    // Toasts without a timer (loading) stay that way.
    const remaining = deadline === undefined ? Infinity : deadline - Date.now();
    clearToastTimer(id);
    pausedToasts.set(id, remaining);
  },

  resume: (id) => {
    const remaining = pausedToasts.get(id);
    if (remaining === undefined) return;
    pausedToasts.delete(id);
    if (!get().toasts.some((t) => t.id === id)) return;
    startToastTimer(id, Math.max(remaining, MIN_RESUME_MS));
  },
}));

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

function toast(title: string, opts?: Partial<Omit<ToastData, 'id' | 'title' | 'type'>>) {
  return useToastStore.getState().add({ title, type: 'default', ...opts });
}

toast.success = (
  title: string,
  opts?: Partial<Omit<ToastData, 'id' | 'title' | 'type'>>,
) => useToastStore.getState().add({ title, type: 'success', ...opts });

toast.error = (title: string, opts?: Partial<Omit<ToastData, 'id' | 'title' | 'type'>>) =>
  useToastStore.getState().add({ title, type: 'error', duration: 8000, ...opts });

toast.info = (title: string, opts?: Partial<Omit<ToastData, 'id' | 'title' | 'type'>>) =>
  useToastStore.getState().add({ title, type: 'info', ...opts });

toast.warning = (
  title: string,
  opts?: Partial<Omit<ToastData, 'id' | 'title' | 'type'>>,
) => useToastStore.getState().add({ title, type: 'warning', ...opts });

/** A spinner toast that stays until `toast.dismiss`. */
toast.loading = (title: string) =>
  useToastStore.getState().add({ title, type: 'loading', duration: Infinity });

toast.promise = <T,>(
  promise: Promise<T>,
  messages: { loading: string; success: string; error: string },
  opts?: Partial<Omit<ToastData, 'id' | 'title' | 'type'>>,
): Promise<T> => {
  const id = useToastStore.getState().add({
    title: messages.loading,
    ...opts,
    type: 'loading',
    duration: Infinity,
  });

  return promise
    .then((result) => {
      useToastStore.getState().update(id, {
        title: messages.success,
        type: 'success',
        duration: useToastStore.getState().config.duration,
      });
      return result;
    })
    .catch((error) => {
      useToastStore.getState().update(id, {
        title: messages.error,
        type: 'error',
        duration: useToastStore.getState().config.duration,
      });
      throw error;
    });
};

toast.dismiss = (id: string) => useToastStore.getState().dismiss(id);

export { toast, useToastStore };

// ---------------------------------------------------------------------------
// Component Helpers
// ---------------------------------------------------------------------------

// Map position to styles
const getPositionStyle = (
  position: ToastPosition,
  insets: { top: number; bottom: number },
) => {
  switch (position) {
    case 'top-left':
      return { top: insets.top + 10, left: 16, width: 320 };
    case 'top-center':
      return { top: insets.top + 10, left: 16, right: 16 };
    case 'top-right':
      return { top: insets.top + 10, right: 16, width: 320 };
    case 'bottom-left':
      return { bottom: insets.bottom + 10, left: 16, width: 320 };
    case 'bottom-center':
      return { bottom: insets.bottom + 10, left: 16, right: 16 };
    case 'bottom-right':
      return { bottom: insets.bottom + 10, right: 16, width: 320 };
    default:
      return { top: insets.top + 10, left: 16, right: 16 };
  }
};

// Map type to border colors
const getTypeStyles = (type: ToastType) => {
  switch (type) {
    case 'success':
      return 'border-l-green-500';
    case 'error':
      return 'border-l-red-500';
    case 'warning':
      return 'border-l-amber-500';
    case 'info':
      return 'border-l-blue-500';
    default:
      return 'border-l-primary/50';
  }
};

// Subtle Animation Config
// Damping 30 + Mass 0.8 = Snappy but not "springy/bouncy"
const LAYOUT_ANIMATION = LinearTransition.springify()
  .damping(30)
  .mass(0.8)
  .stiffness(200);
const ENTER_ANIMATION_DOWN = FadeInDown.springify().damping(30).mass(0.8).stiffness(200);
const ENTER_ANIMATION_UP = FadeInUp.springify().damping(30).mass(0.8).stiffness(200);
const EXIT_ANIMATION_DOWN = FadeOutDown.springify().damping(30).mass(0.8).stiffness(200);
const EXIT_ANIMATION_UP = FadeOutUp.springify().damping(30).mass(0.8).stiffness(200);

// ---------------------------------------------------------------------------
// Toaster Component
// ---------------------------------------------------------------------------

interface ToasterProps {
  position?: ToastPosition;
  limit?: number;
  duration?: number;
}

export function Toaster({
  position = 'top-center',
  limit = 3,
  duration = 4000,
}: ToasterProps) {
  const { toasts, dismiss, setConfig } = useToastStore();
  const insets = useSafeAreaInsets();

  // Sync props to store config
  useEffect(() => {
    setConfig({ limit, duration });
  }, [limit, duration, setConfig]);

  if (toasts.length === 0) return null;

  // Determine stack direction based on position (Top positions stack down, Bottom positions stack up)
  const isBottom = position.startsWith('bottom');

  const sortedToasts = isBottom ? [...toasts] : [...toasts].reverse();
  const normalToasts = sortedToasts.filter((t) => !t.useModal);
  const modalToasts = sortedToasts.filter((t) => t.useModal);
  const dismissModalToasts = () => {
    modalToasts.forEach((t) => dismiss(t.id));
  };

  // Toasts in a native overlay (iOS) or a Modal (Android) sit outside the app's
  // gesture root, so their list gets its own for the swipe.
  const renderToastList = (list: ToastData[], ownGestureRoot: boolean) => {
    const Container = ownGestureRoot ? GestureHandlerRootView : View;
    return (
      <Container
        pointerEvents="box-none"
        style={[
          styles.list,
          { flexDirection: isBottom ? 'column-reverse' : 'column' },
          getPositionStyle(position, insets),
        ]}>
        {list.map((t) => (
          <Animated.View
            key={t.id}
            layout={LAYOUT_ANIMATION}
            entering={isBottom ? ENTER_ANIMATION_UP : ENTER_ANIMATION_DOWN}
            exiting={isBottom ? EXIT_ANIMATION_UP : EXIT_ANIMATION_DOWN}>
            <SwipeToDismiss id={t.id}>
              <ToastCard toast={t} onDismiss={() => dismiss(t.id)} />
            </SwipeToDismiss>
          </Animated.View>
        ))}
      </Container>
    );
  };

  if (Platform.OS === 'ios') {
    return (
      <Portal name="toast-portal">
        <RNFullWindowOverlay>{renderToastList(sortedToasts, true)}</RNFullWindowOverlay>
      </Portal>
    );
  }

  return (
    <Portal name="toast-portal">
      {normalToasts.length > 0 && renderToastList(normalToasts, false)}

      {modalToasts.length > 0 && (
        <Modal
          visible={true}
          transparent={true}
          animationType="none"
          onRequestClose={dismissModalToasts}>
          <TouchableWithoutFeedback
            onPress={dismissModalToasts}
            accessible={false}
            importantForAccessibility="no">
            <View style={StyleSheet.absoluteFill} />
          </TouchableWithoutFeedback>
          {renderToastList(modalToasts, true)}
        </Modal>
      )}
    </Portal>
  );
}

const styles = StyleSheet.create({
  list: { position: 'absolute', zIndex: 50, gap: 8 },
});

/** From this system text scale (Android "Large"), a toast's action button sits under its text. */
const TOAST_ACTION_STACK_FONT_SCALE = 1.3;

/**
 * Whether the action button goes under the text: beside it at large text sizes,
 * it squeezed the text until words broke mid-word.
 */
export function stacksToastAction(fontScale: number) {
  // Android sends its scale as a float: "Large" arrives as 1.2999999523162842.
  return fontScale >= TOAST_ACTION_STACK_FONT_SCALE - 0.01;
}

function ToastCard({ toast: t, onDismiss }: { toast: ToastData; onDismiss: () => void }) {
  // `t` is the toast here.
  const { t: translate } = useTranslation();
  const { fontScale } = useWindowDimensions();
  const stacked = stacksToastAction(fontScale);
  const action = t.action && (
    <ToastPrimitive.Action
      className={cn('bg-primary rounded px-3 py-1.5', stacked ? 'max-w-full' : 'ms-3')}
      hitSlop={8}
      onPress={t.action.onPress}>
      <Text className="text-primary-foreground text-xs font-body-semibold">
        {t.action.label}
      </Text>
    </ToastPrimitive.Action>
  );
  return (
    <ToastPrimitive.Root
      open={true}
      onOpenChange={(open) => {
        if (!open) onDismiss();
      }}
      // Added border-l-4 and dynamic color class
      className={cn(
        'bg-card border-border shadow-foreground/5 flex-row items-center justify-between rounded-xl border border-l-4 p-4 shadow-xl',
        getTypeStyles(t.type),
      )}>
      <View className="flex-1">
        <View className="flex-row items-center gap-3">
          <View>
            {t.type === 'loading' ? (
              <ActivityIndicator size="small" colorClassName="accent-primary" />
            ) : (
              <Icon
                as={TOAST_ICONS[t.type].icon}
                className={TOAST_ICONS[t.type].className}
              />
            )}
          </View>

          <View className="flex-1 gap-1">
            <ToastPrimitive.Title className="text-foreground text-sm font-body-semibold">
              {t.title}
            </ToastPrimitive.Title>
            {t.description && (
              <ToastPrimitive.Description className="text-foreground text-sm">
                {t.description}
              </ToastPrimitive.Description>
            )}
          </View>
        </View>
        {/* Indented to line up with the text (icon 20 + gap 12); padding, not a margin
            on the button, so max-w-full keeps a long label inside the card. */}
        {stacked && action && <View className="mt-3 items-start ps-8">{action}</View>}
      </View>

      {!stacked && action}

      {/* A loading toast has no close button; it ends with its work (or a swipe). */}
      {t.type !== 'loading' && (
        <ToastPrimitive.Close
          accessibilityLabel={translate('common.close')}
          className="active:bg-secondary rounded-full p-1">
          <Icon as={X} className="text-foreground size-5 stroke-[1.5px]" />
        </ToastPrimitive.Close>
      )}
    </ToastPrimitive.Root>
  );
}

// Declared before the worklet below: worklets capture their closure when created.
const SWIPE_DISTANCE = 1 / 3;
const SWIPE_VELOCITY = 800;

/**
 * Whether a horizontal drag ends by throwing the toast away: past a third of
 * its width, or flicked faster than `SWIPE_VELOCITY` (pt/s) in the drag's direction.
 */
export function shouldSwipeDismiss(
  translationX: number,
  velocityX: number,
  width: number,
) {
  'worklet';
  // Before the first layout there is no width; only a flick counts then.
  if (width > 0 && Math.abs(translationX) > width * SWIPE_DISTANCE) return true;
  return (
    Math.abs(velocityX) > SWIPE_VELOCITY &&
    Math.sign(velocityX) === Math.sign(translationX)
  );
}

/**
 * Swipe left or right to dismiss. The toast follows the finger and fades; a
 * short drag springs back. Its auto-dismiss timer holds while a finger is on
 * it. Vertical drags and taps on its buttons are left to them.
 */
function SwipeToDismiss({ id, children }: React.PropsWithChildren<{ id: string }>) {
  const reducedMotion = useReducedMotion();
  const translateX = useSharedValue(0);
  const width = useSharedValue(0);
  const dismissed = useSharedValue(false);
  const { dismiss, pause, resume } = useToastStore.getState();

  // Stable across re-renders, so another toast arriving mid-drag doesn't swap
  // the gesture under the finger.
  const pan = React.useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-12, 12])
        .failOffsetY([-12, 12])
        // A thrown toast is on its way out; touching it again changes nothing.
        .onBegin(() => {
          if (!dismissed.value) scheduleOnRN(pause, id);
        })
        .onUpdate((event) => {
          if (!dismissed.value) translateX.value = event.translationX;
        })
        .onEnd((event, success) => {
          if (dismissed.value) return;
          // A cancelled gesture (the system took the touch) never dismisses;
          // onFinalize springs it back.
          if (
            !success ||
            !shouldSwipeDismiss(event.translationX, event.velocityX, width.value)
          ) {
            return;
          }
          dismissed.value = true;
          if (reducedMotion) {
            scheduleOnRN(dismiss, id);
            return;
          }
          const direction = Math.sign(event.translationX || event.velocityX) || 1;
          // Dismissed even if the fly-off is interrupted: the throw decided it.
          translateX.value = withTiming(
            direction * (width.value + 48),
            { duration: 160 },
            () => scheduleOnRN(dismiss, id),
          );
        })
        .onFinalize(() => {
          // Runs after every touch, tap or drag; a thrown toast is already going.
          if (dismissed.value) return;
          if (translateX.value !== 0) translateX.value = withTiming(0, { duration: 180 });
          scheduleOnRN(resume, id);
        }),
    [dismiss, dismissed, id, pause, reducedMotion, resume, translateX, width],
  );

  const style = useAnimatedStyle(() => {
    const progress = Math.min(Math.abs(translateX.value) / Math.max(width.value, 1), 1);
    return {
      opacity: 1 - progress,
      transform: [{ translateX: translateX.value }],
    };
  });

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={style}
        onLayout={(event) => {
          width.value = event.nativeEvent.layout.width;
        }}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}
