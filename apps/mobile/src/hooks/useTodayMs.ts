import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { startOfToday, startOfTomorrow } from 'date-fns';

const getTodayMs = () => startOfToday().getTime();

function subscribe(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  const waitForMidnight = () => {
    clearTimeout(timer);
    timer = setTimeout(check, startOfTomorrow().getTime() - Date.now());
  };
  const check = () => {
    onChange();
    waitForMidnight();
  };
  waitForMidnight();
  // Timers stop in the background, and the clock can be changed there.
  const subscription = AppState.addEventListener('change', (state) => {
    if (state === 'active') check();
  });
  return () => {
    clearTimeout(timer);
    subscription.remove();
  };
}

/**
 * The start of the current day in ms. Re-renders only when the day changes: at
 * midnight, or on return to the app. Use it instead of `new Date()` while
 * rendering, which the React Compiler runs once and then caches.
 */
export function useTodayMs() {
  return useSyncExternalStore(subscribe, getTodayMs);
}
