import { View } from 'react-native';
import { ScopedTheme } from 'uniwind';
import { useTranslation } from '~/lib/i18n';
import { Button } from '~/components/ui/button';
import { Text } from '~/components/ui/text';
import { OnboardingScaffold } from './OnboardingScaffold';
import {
  WelcomeShowBackdrop,
  WelcomeShowStage,
  useWelcomeShow,
  useWelcomeShowLayout,
} from './welcome/WelcomeShow';

/**
 * The welcome show once more for people who used Tackbok before 2.0, on the
 * first launch after the update, so they see it too. It ends on Continue, which
 * opens Home (the profile menu then has a "What's new" card).
 */
export function WelcomeBackScreen({ onContinue }: { onContinue: () => void }) {
  const { t } = useTranslation();
  const show = useWelcomeShow();
  const { logoCenter, taglineRef, footerRef, measureVeil } = useWelcomeShowLayout(show);

  return (
    <OnboardingScaffold
      backdrop={<WelcomeShowBackdrop show={show} logoCenter={logoCenter} />}
      footer={
        <ScopedTheme theme={show.shownThemeId}>
          <View ref={footerRef} onLayout={measureVeil}>
            <Button
              variant="primary"
              size="lg"
              // Grows with large text instead of clipping the label.
              className="h-auto min-h-11 py-2"
              onPress={onContinue}>
              <Text className="text-lg">{t('common.continue')}</Text>
            </Button>
          </View>
        </ScopedTheme>
      }>
      <WelcomeShowStage show={show} logoCenter={logoCenter} />
      <ScopedTheme theme={show.shownThemeId}>
        <View ref={taglineRef} onLayout={measureVeil}>
          <Text className="text-base text-foreground text-center">
            {t('onboarding.aPrivatePlaceForYourGratitudeFreeOfflineYours')}
          </Text>
        </View>
      </ScopedTheme>
    </OnboardingScaffold>
  );
}
