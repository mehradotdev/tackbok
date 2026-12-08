import { useEffect, useRef } from 'react';
import { requireOptionalNativeModule } from 'expo';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { create } from 'zustand';

type BarStyle = 'light' | 'dark';

function applyAndroidStyle(style: BarStyle) {
  if (process.env.EXPO_OS !== 'android') return;
  // Keep Expo's normal behavior in older binaries that lack the native workaround.
  // Android needs the controller on the attached view after runtime theme changes.
  void requireOptionalNativeModule<{ setStyle(darkIcons: boolean): Promise<void> }>(
    'SystemBarAppearanceModule',
  )
    ?.setStyle(style === 'dark')
    .catch(() => {
      // The activity may have gone away while the update was queued.
    });
}

/**
 * A style the focused Home screen wants instead of the app's (#312: its icons
 * follow the header title). The root `AppStatusBar` applies it, so Android keeps
 * a single writer and no screen's effect can race the root's.
 */
export const useStatusBarOverride = create<{ style: BarStyle | null }>(() => ({
  style: null,
}));

export function AppStatusBar({ style }: { style: BarStyle }) {
  useEffect(() => applyAndroidStyle(style), [style]);

  return <StatusBar style={style} />;
}

/**
 * A screen's own status bar style while it is mounted (the welcome screen
 * wears themes it has not saved). `appStyle` is the app's style, put back on
 * Android when the screen goes; iOS drops the screen's option with it.
 */
export function ScreenStatusBar({
  style,
  appStyle,
}: {
  style: BarStyle;
  appStyle: BarStyle;
}) {
  const appStyleRef = useRef(appStyle);
  useEffect(() => {
    appStyleRef.current = appStyle;
  }, [appStyle]);
  useEffect(() => () => applyAndroidStyle(appStyleRef.current), []);

  // iOS release builds take the native-stack option; the dev client (and
  // Android) follow the last mounted <StatusBar>, so set both.
  return (
    <>
      {process.env.EXPO_OS === 'ios' && (
        <Stack.Screen options={{ statusBarStyle: style }} />
      )}
      <AppStatusBar style={style} />
    </>
  );
}
