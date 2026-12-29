import { useEffect } from 'react';
import { View, ScrollView } from 'react-native';
import { ScreenHeader } from '~/components/ScreenHeader';
import { useTranslation } from '~/lib/i18n';
import { markNewDotSeen } from '~/lib/newFeatures';
import { NotificationsSection } from './sections/NotificationsSection';
import { JournalingSection } from './sections/JournalingSection';
import { SecuritySection } from './sections/SecuritySection';
import { BackupRestoreSection } from './sections/BackupRestoreSection';
import { AppInfoSection } from './sections/AppInfoSection';
import { DangerZoneSection } from './sections/DangerZoneSection';
import { JournalFocusAreasSheet } from './JournalFocusAreasSheet';
import { SettingsSection } from './SettingsSection';
import SettingsLanguageComp from './SettingsLanguageComp';

export default function SettingsScreen() {
  const { t } = useTranslation();

  useEffect(() => markNewDotSeen('settings'), []);

  return (
    <>
      <View className="flex-1 bg-background">
        {/* Header */}
        <ScreenHeader title={t('common.settings')} />

        {/* Settings Content */}
        <ScrollView className="px-safe">
          <SettingsSection title={t('settings.language')} className="pt-4">
            <SettingsLanguageComp isLast />
          </SettingsSection>
          <NotificationsSection />
          <JournalingSection />
          <SecuritySection />
          <BackupRestoreSection />
          <AppInfoSection />
          <DangerZoneSection />

          {/* Bottom spacing */}
          <View className="h-8" />
        </ScrollView>
      </View>

      <JournalFocusAreasSheet />
    </>
  );
}
