import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import HomeScreen from '~/screens/home';
import { WelcomeBackScreen } from '~/screens/onboarding/WelcomeBackScreen';
import { appUpdatedFromBefore } from '~/lib/appVersion';
import { useSettingsStore } from '~/lib/settings';

/**
 * Whether this launch already mounted the index. Only the first may greet:
 * replaying onboarding (or Delete All) mounts it again on the same launch.
 */
let indexMounted = false;

export default function Home() {
  const hasCompletedOnboarding = useSettingsStore((s) => s.hasCompletedOnboarding);
  // Once, on the first launch after updating from 1.x. Shown in place of Home,
  // so Home still opens as the launch's first Home (its "What's new" sheet
  // only appears there).
  const [welcomeBack, setWelcomeBack] = useState(
    () => !indexMounted && hasCompletedOnboarding && appUpdatedFromBefore(2),
  );
  useEffect(() => {
    indexMounted = true;
  }, []);
  // 2.0 brought new Home tips, so they play once more after the greeting. Set
  // as it shows, not on Continue: closing the app mid-greeting still leaves
  // them due, while Home (and so the tips) can't open before Continue.
  useEffect(() => {
    if (welcomeBack) useSettingsStore.getState().setHasSeenHomeCoachMarks(false);
  }, [welcomeBack]);

  if (!hasCompletedOnboarding) {
    return <Redirect href="/onboarding/welcome" />;
  }
  if (welcomeBack) {
    return <WelcomeBackScreen onContinue={() => setWelcomeBack(false)} />;
  }
  return <HomeScreen />;
}
