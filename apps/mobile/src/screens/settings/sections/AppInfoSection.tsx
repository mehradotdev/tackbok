import { useState } from 'react';
import { Linking, View } from 'react-native';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import * as Application from 'expo-application';
import * as Updates from 'expo-updates';
import {
  Share2,
  HelpCircle,
  FileText,
  Shield,
  BarChart3,
  Info,
  CloudDownload,
  RotateCcw,
  RefreshCw,
} from 'lucide-react-native';
import { track } from '~/lib/analytics';
import { useTranslation } from '~/lib/i18n';
import { useSettingsStore } from '~/lib/settings';
import {
  checkForAppUpdate,
  restartToApplyAppUpdate,
  useAppUpdates,
  type AppUpdateCheckResult,
} from '~/lib/appUpdates';
import { findStoreUpdate } from '~/lib/storeUpdate';
import { useStoreUpdateStore } from '~/lib/storeUpdateState';
import { toast } from '~/components/ui/toast';
import { Text } from '~/components/ui/text';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '~/components/ui/alert-dialog';
import { SettingsSection } from '../SettingsSection';
import { SettingsRow } from '~/components/SettingsRow';
import { shareTackbok } from '~/lib/sharing/share-app';
import { formatVersionLabel } from '~/lib/versionLabel';

export function AppInfoSection() {
  const router = useRouter();
  const { t, locale, isRTL } = useTranslation();
  const {
    analyticsEnabled,
    setAnalyticsEnabled,
    lastUpdateCheckAt,
    setLastUpdateCheckAt,
  } = useSettingsStore();
  const [isManualCheckRunning, setIsManualCheckRunning] = useState(false);
  const [showReplayOnboardingDialog, setShowReplayOnboardingDialog] = useState(false);
  const { isChecking, isDownloading, isUpdatePending } = useAppUpdates();
  const storeUpdate = useStoreUpdateStore((s) => s.available);

  const appVersion =
    Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? '1.0.0';
  const buildVersion = Application.nativeBuildVersion;
  const nativeVersion = buildVersion ? `${appVersion} (${buildVersion})` : appVersion;
  const displayedVersion = formatVersionLabel(
    nativeVersion,
    Updates,
    Constants.expoConfig?.extra?.gitCommit,
    locale,
    isRTL,
  );
  const lastUpdateCheckDate = lastUpdateCheckAt ? new Date(lastUpdateCheckAt) : null;
  const lastUpdateCheckTime =
    lastUpdateCheckDate && !Number.isNaN(lastUpdateCheckDate.getTime())
      ? new Intl.DateTimeFormat(locale, {
          dateStyle: 'medium',
          timeStyle: 'short',
        }).format(lastUpdateCheckDate)
      : t('appInfo.never');
  const isUpdateBusy = isManualCheckRunning || isChecking || isDownloading;

  const handleRestart = async () => {
    try {
      await restartToApplyAppUpdate();
    } catch (error) {
      console.warn('Failed to restart to apply the downloaded update:', error);
      toast.error(t('appInfo.unableToUpdate'));
    }
  };

  const openStore = (storeUrl: string) => {
    track('store_update_answered', { source: 'app_info', answer: 'update' });
    Linking.openURL(storeUrl).catch(() => {
      toast.error(t('appInfo.unableToOpenTheStore'));
    });
  };

  const handleCheckForUpdates = async () => {
    setIsManualCheckRunning(true);
    // The user asked, so the store is checked afresh (not the daily cache) while
    // the OTA check runs. A failed store check keeps the last known answer.
    const storeCheck = findStoreUpdate({ refresh: true }).catch(
      () => useStoreUpdateStore.getState().available,
    );
    try {
      let result: AppUpdateCheckResult | 'failed';
      try {
        result = await checkForAppUpdate();
      } catch (error) {
        console.warn('Failed to check for or download an app update:', error);
        result = 'failed';
      }
      const storeResult = await storeCheck;
      if (result === 'current' || result === 'downloaded') {
        setLastUpdateCheckAt(new Date().toISOString());
      }

      if (storeResult) {
        // A store update is the bigger one: it wins over a downloaded OTA, which
        // still applies on the next cold start.
        const { storeUrl } = storeResult;
        toast.info(t('storeUpdate.title'), {
          action: {
            label: t('storeUpdate.update'),
            onPress: () => openStore(storeUrl),
          },
        });
      } else if (result === 'failed') {
        toast.error(t('appInfo.unableToUpdate'));
      } else if (result === 'unavailable') {
        // This path only runs in Expo Go/development builds, so it does not
        // need to expand the end-user translation catalog.
        toast.info('Updates are unavailable in development builds');
      } else if (result === 'downloaded') {
        toast.success(t('appInfo.updateDownloadedRestartToApplyIt'), {
          action: {
            label: t('appInfo.restart'),
            onPress: () => void handleRestart(),
          },
        });
      } else {
        toast.success(t('appInfo.youAlreadyHaveTheLatestVersion'));
      }
    } finally {
      setIsManualCheckRunning(false);
    }
  };

  // Check by default; once there is something to do, Check shrinks to an icon
  // beside Restart or Update. The store update wins over a downloaded OTA, which
  // still applies on the next cold start.
  const pendingAction = storeUpdate
    ? {
        label: t('storeUpdate.update'),
        hint: t('storeUpdate.title'),
        onPress: () => openStore(storeUpdate.storeUrl),
      }
    : isUpdatePending
      ? {
          label: t('appInfo.restart'),
          hint: t('appInfo.updateDownloadedRestartToApplyIt'),
          onPress: () => void handleRestart(),
        }
      : null;
  const updateAction = pendingAction ? (
    // -m-1 p-1: room for both buttons' hitSlop inside this row, with no visual change.
    <View className="-m-1 flex-row items-center gap-2 p-1">
      <Button
        variant="ghost"
        size="icon"
        className="size-9"
        hitSlop={4}
        disabled={isUpdateBusy}
        accessibilityLabel={t('appInfo.checkForUpdates')}
        onPress={handleCheckForUpdates}>
        <Icon as={RefreshCw} className="text-muted-foreground size-5" />
      </Button>
      <Button
        variant="secondary"
        size="sm"
        className="h-auto min-h-9 shrink py-1"
        hitSlop={4}
        accessibilityHint={pendingAction.hint}
        onPress={pendingAction.onPress}>
        <Text className="shrink text-center text-sm">{pendingAction.label}</Text>
      </Button>
    </View>
  ) : (
    <Button
      variant="secondary"
      size="sm"
      className="h-auto min-h-9 max-w-full py-1"
      hitSlop={4}
      disabled={isUpdateBusy}
      onPress={handleCheckForUpdates}>
      <Text className="shrink text-center text-sm">{t('appInfo.check')}</Text>
    </Button>
  );

  const handleShare = async () => {
    try {
      const message = t(
        'appInfo.practiceGratitudeWithTackbokASimpleFreeAndPrivateGratitude',
      );
      await shareTackbok(message);
    } catch (error) {
      console.warn('Failed to open the share sheet:', error);
      toast.error(t('common.unknownError'));
    }
  };

  const handleReplayOnboarding = () => {
    setShowReplayOnboardingDialog(false);
    const settings = useSettingsStore.getState();
    settings.setHasCompletedOnboarding(false);
    settings.setIsReplayingOnboarding(true);
    settings.setHasSeenHomeCoachMarks(false);
    // Home's gate sees the cleared flag and redirects into the flow.
    router.dismissTo('/');
  };

  return (
    <SettingsSection title={t('appInfo.appInformation')}>
      <SettingsRow
        label={t('appInfo.version')}
        description={displayedVersion}
        icon={Info}
      />
      <SettingsRow
        label={
          isUpdateBusy ? t('appInfo.checkingForUpdates') : t('appInfo.checkForUpdates')
        }
        description={t('appInfo.lastCheckedTime', { time: lastUpdateCheckTime })}
        icon={CloudDownload}
        onPress={handleCheckForUpdates}
        disabled={isUpdateBusy}
        trailingAction={updateAction}
      />
      <SettingsRow
        label={t('appInfo.shareTackbok')}
        description={t('appInfo.shareTheAppWithFriendsAndFamily')}
        icon={Share2}
        onPress={handleShare}
        showChevron
      />
      <SettingsRow
        label={t('appInfo.analytics')}
        description={t('appInfo.analyticsDescription')}
        icon={BarChart3}
        onPress={() => setAnalyticsEnabled(!analyticsEnabled)}
        checked={analyticsEnabled}
      />
      <SettingsRow
        label={t('appInfo.faq')}
        icon={HelpCircle}
        onPress={() => {
          Linking.openURL('https://tackbok.org/faq');
        }}
        isExternalLink
      />
      <SettingsRow
        label={t('appInfo.termsConditions')}
        icon={FileText}
        onPress={() => {
          Linking.openURL('https://tackbok.org/terms');
        }}
        isExternalLink
      />
      <SettingsRow
        label={t('appInfo.privacyPolicy')}
        icon={Shield}
        onPress={() => {
          Linking.openURL('https://tackbok.org/privacy');
        }}
        isExternalLink
      />
      <SettingsRow
        label={t('onboarding.replayOnboarding')}
        description={t('onboarding.runTheWelcomeSetupAgain')}
        icon={RotateCcw}
        onPress={() => setShowReplayOnboardingDialog(true)}
        showChevron
        isLast
      />

      <AlertDialog
        open={showReplayOnboardingDialog}
        onOpenChange={setShowReplayOnboardingDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('onboarding.replayOnboarding2')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('onboarding.theWelcomeSetupWillStartAgainYourJournalEntriesAnd')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>{t('common.cancel')}</Text>
            </AlertDialogCancel>
            <AlertDialogAction onPress={handleReplayOnboarding}>
              <Text>{t('onboarding.replay')}</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SettingsSection>
  );
}
