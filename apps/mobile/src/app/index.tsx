import { useState } from 'react';
import { Redirect } from 'expo-router';
import HomeScreen from '~/screens/home';
import { WelcomeBackScreen } from '~/screens/onboarding/WelcomeBackScreen';
import { appUpdatedFromBefore } from '~/lib/appVersion';
import { useSettingsStore } from '~/lib/settings';

export default function Home() {
  const hasCompletedOnboarding = useSettingsStore((s) => s.hasCompletedOnboarding);
  // Once, on the first launch after updating from 1.x. Shown in place of Home,
  // so Home still opens as the launch's first Home (its "What's new" sheet
  // only appears there).
  const [welcomeBack, setWelcomeBack] = useState(
    () => hasCompletedOnboarding && appUpdatedFromBefore(2),
  );

  if (!hasCompletedOnboarding) {
    return <Redirect href="/onboarding/welcome" />;
  }
  if (welcomeBack) {
    return <WelcomeBackScreen onContinue={() => setWelcomeBack(false)} />;
  }
  return <HomeScreen />;
}
