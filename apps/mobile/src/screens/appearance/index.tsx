import { useEffect } from 'react';
import { ScrollView, View } from 'react-native';
import { ScreenHeader } from '~/components/ScreenHeader';
import { useTranslation } from '~/lib/i18n';
import { markNewDotSeen } from '~/lib/newFeatures';
import { AppearanceSection } from '~/screens/settings/sections/AppearanceSection';
import { TypographySection } from '~/screens/settings/sections/TypographySection';
import { TimelineSection } from '~/screens/settings/sections/TimelineSection';
import { ThemePickerSheet } from '~/screens/settings/ThemePickerSheet';
import { FontPickerSheet } from '~/screens/settings/FontPickerSheet';
import { AppIconPickerSheet } from '~/screens/settings/AppIconPickerSheet';

export default function AppearanceScreen() {
  const { t } = useTranslation();

  useEffect(() => markNewDotSeen('appearance'), []);

  return (
    <>
      <View className="flex-1 bg-background">
        <ScreenHeader title={t('appearance.appearance')} />

        <ScrollView className="px-safe" contentContainerClassName="pt-4">
          <AppearanceSection />
          <TypographySection />
          <TimelineSection />
          <View className="h-8" />
        </ScrollView>
      </View>

      <ThemePickerSheet />
      <FontPickerSheet />
      <AppIconPickerSheet />
    </>
  );
}
