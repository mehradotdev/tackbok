import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { View, useWindowDimensions } from 'react-native';
import * as Application from 'expo-application';
import Constants from 'expo-constants';
import { useFocusEffect, useRouter, type Href } from 'expo-router';
import { TrueSheet } from '@lodev09/react-native-true-sheet';
import { Cloud, FileInput, X } from 'lucide-react-native';
import { cn } from 'tailwind-variants';
import { ScopedTheme, useCSSVariable } from 'uniwind';
import { SHEET_NAMES } from '~/constants';
import { useTranslation } from '~/lib/i18n';
import { useSettingsStore } from '~/lib/settings';
import { useCanDrawSkia } from '~/lib/skiaGpu';
import { hasAnyEntries } from '~/db/queries';
import { DEFAULT_THEME_SHEET_RADIUS, isThemeDark } from '~/lib/theme/themes';
import { chooseTheme } from '~/lib/theme/chooseTheme';
import {
  useBackupImportFlow,
  type PendingImportSelection,
} from '~/hooks/useBackupImportFlow';
import { type BackupImportSource } from '~/lib/backupImport';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Text } from '~/components/ui/text';
import { LanguageSelectControl } from '~/components/LanguageSelectControl';
import { ScreenStatusBar } from '~/components/AppStatusBar';
import {
  GratitudeJournalLogoIcon,
  PresentlyLogoIcon,
} from '~/components/ImportSourceIcons';
import { SettingsImportModeModal } from '~/screens/settings/SettingsImportModeModal';
import { SettingsImportProgressModal } from '~/screens/settings/SettingsImportProgressModal';
import { SettingsImportSummaryModal } from '~/screens/settings/SettingsImportSummaryModal';
import { OnboardingScaffold } from './OnboardingScaffold';
import { useOnboardingStepView } from './useOnboardingStepView';
import { useNavigateOnce } from './useNavigateOnce';
import {
  WelcomeShowBackdrop,
  WelcomeShowStage,
  useWelcomeShow,
  useWelcomeShowLayout,
} from './welcome/WelcomeShow';
import { ThemeDial } from './welcome/ThemeDial';
import { canShowStills } from './welcome/show-stills';
import { useThemeCycle } from './welcome/useThemeCycle';
import { BackdropCover } from '~/lib/backdropCover';

const APP_VERSION =
  Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? '';

function ImportSourceSheet({
  onSelectSource,
}: {
  onSelectSource: (source: BackupImportSource | 'google-drive') => void;
}) {
  const { t } = useTranslation();
  const [backgroundColor, themeRadiusStr, mutedFgColor] = useCSSVariable([
    '--color-background',
    '--theme-radius',
    '--color-muted-foreground',
  ]);
  const sheetRadius = String(themeRadiusStr) === '0' ? 0 : DEFAULT_THEME_SHEET_RADIUS;

  const sources: {
    source: BackupImportSource | 'google-drive';
    label: string;
    description: string;
    icon: ComponentType;
  }[] = [
    {
      source: 'google-drive',
      label: t('backup.googleDriveBackup'),
      description: t('cloud.restoreFromYourCloudBackup'),
      icon: Cloud,
    },
    {
      source: 'tackbok',
      label: t('onboarding.tackbokBackup'),
      description: t('backup.restoreYourDataFromAZipFile'),
      icon: FileInput,
    },
    {
      source: 'gratitudeApp',
      label: t('onboarding.gratitudeApp'),
      description: t('backup.importDataFromAGratitudeAppZipBackup'),
      icon: GratitudeJournalLogoIcon,
    },
    {
      source: 'presently',
      label: t('onboarding.presentlyApp'),
      description: t('backup.restoreYourDataFromAPresentlyCsvFile'),
      icon: PresentlyLogoIcon,
    },
  ];

  return (
    <TrueSheet
      name={SHEET_NAMES.ONBOARDING_IMPORT}
      detents={['auto']}
      cornerRadius={sheetRadius}
      grabber={true}
      grabberOptions={{ topMargin: 8, color: mutedFgColor as string, adaptive: false }}
      backgroundStyle={{ backgroundColor: backgroundColor as string }}>
      <BackdropCover />
      <View className="bg-background pt-2 pb-8">
        {/* Header */}
        <View className="flex-row items-center justify-between px-5 pt-3 pb-2">
          <Text className="text-xl font-body-bold text-foreground">
            {t('onboarding.importYourJournal')}
          </Text>
          <Button
            onPress={() => TrueSheet.dismiss(SHEET_NAMES.ONBOARDING_IMPORT)}
            variant="ghost"
            className="p-1 -mr-2"
            accessibilityLabel={t('common.close')}>
            <Icon as={X} className="text-foreground" />
          </Button>
        </View>

        <Text className="px-5 pb-3 text-sm text-muted-foreground">
          {t('onboarding.whereIsYourJournalComingFrom')}
        </Text>

        <View className="mx-4 bg-card rounded-lg border border-border overflow-hidden">
          {sources.map((item, index) => (
            <Button
              key={item.source}
              variant="ghost"
              size="none"
              onPress={() => onSelectSource(item.source)}
              className={cn(
                'w-full flex-row items-center justify-start h-auto px-4 py-3 rounded-none',
                index < sources.length - 1 && 'border-b border-border',
              )}>
              <View className="mr-3">
                <Icon as={item.icon} className="text-foreground size-6" />
              </View>
              <View className="flex-1">
                <Text className="text-base font-body-semibold text-foreground">
                  {item.label}
                </Text>
                <Text className="text-sm text-muted-foreground mt-0.5">
                  {item.description}
                </Text>
              </View>
            </Button>
          ))}
        </View>
      </View>
    </TrueSheet>
  );
}

export default function OnboardingWelcomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const show = useWelcomeShow();
  const { logoCenter, taglineRef, footerRef, measureVeil } = useWelcomeShowLayout(show);
  const { width, height } = useWindowDimensions();
  const canDraw = useCanDrawSkia();
  const cycle = useThemeCycle({
    settled: show.settled,
    stillsOn: canDraw && canShowStills(width, height),
  });
  // The show's themes until it settles, then the dial's.
  const shownThemeId = show.settled ? cycle.shownThemeId : show.shownThemeId;
  const savedTheme = useSettingsStore((s) => s.theme);
  const reopenImportSheet = useRef(false);
  const navigateOnce = useNavigateOnce();

  // Moving on keeps the theme the dial shows. A replay from Settings keeps the
  // saved theme instead, unless the person picked one on the dial (a pick is
  // saved straight away).
  const { settle } = cycle;
  const adoptShownTheme = useCallback(() => {
    const centredThemeId = settle();
    const { isReplayingOnboarding, theme } = useSettingsStore.getState();
    if (!isReplayingOnboarding && centredThemeId !== theme) chooseTheme(centredThemeId);
  }, [settle]);

  useFocusEffect(
    useCallback(() => {
      if (!reopenImportSheet.current) return;
      reopenImportSheet.current = false;
      // A Drive restore that went through is on its way past this screen.
      if (useSettingsStore.getState().hasCompletedOnboarding) return;
      void TrueSheet.present(SHEET_NAMES.ONBOARDING_IMPORT);
    }, []),
  );

  useOnboardingStepView('welcome');

  const handleImportDone = useCallback(
    (source: BackupImportSource) => {
      adoptShownTheme();
      if (source === 'tackbok') {
        // A Tackbok backup restores the profile (name, photo) but not
        // the theme or focus areas, so only the name step is skipped, and only
        // when the backup brought a name.
        router.push(
          useSettingsStore.getState().profileName
            ? '/onboarding/theme'
            : '/onboarding/name',
        );
      } else {
        // Presently / Gratitude App bring entries only; continue the full flow.
        router.push('/onboarding/name');
      }
    },
    [adoptShownTheme, router],
  );

  const {
    importProgress,
    importSummary,
    pendingImportSelection,
    selectImportFile,
    runPendingImport,
    startPresentlyImport,
    clearPendingImport,
    closeImportSummary,
  } = useBackupImportFlow(handleImportDone);

  // Skip or overwrite only matters for entries and a profile already here
  // (Skip keeps the current profile). On a first run both are empty, so
  // import straight away; a replay with either still asks.
  const [askModeFor, setAskModeFor] = useState<PendingImportSelection | null>(null);
  useEffect(() => {
    if (!pendingImportSelection) return;
    let cancelled = false;
    const { profileName, profileImageUri } = useSettingsStore.getState();
    const hasProfile = Boolean(profileName || profileImageUri);
    hasAnyEntries()
      .catch(() => true)
      .then((hasEntries) => {
        if (cancelled) return;
        if (hasEntries || hasProfile) setAskModeFor(pendingImportSelection);
        else void runPendingImport('skip');
      });
    return () => {
      cancelled = true;
    };
  }, [pendingImportSelection, runPendingImport]);

  const handleSelectImportSource = useCallback(
    async (source: BackupImportSource | 'google-drive') => {
      await TrueSheet.dismiss(SHEET_NAMES.ONBOARDING_IMPORT);
      if (source === 'google-drive') {
        adoptShownTheme();
        reopenImportSheet.current = true;
        router.push('/cloud-backup?origin=onboarding' as Href);
      } else if (source === 'presently') {
        await startPresentlyImport();
      } else {
        await selectImportFile(source as PendingImportSelection['source']);
      }
    },
    [adoptShownTheme, router, selectImportFile, startPresentlyImport],
  );

  return (
    <OnboardingScaffold
      backdrop={<WelcomeShowBackdrop show={show} logoCenter={logoCenter} cycle={cycle} />}
      // The corner control and the footer take the colours of the theme on screen.
      topBarEnd={
        <ScopedTheme theme={shownThemeId}>
          <LanguageSelectControl variant="chip" />
        </ScopedTheme>
      }
      overlays={
        <>
          {cycle.active && cycle.focused && (
            <ScreenStatusBar
              style={isThemeDark(shownThemeId) ? 'light' : 'dark'}
              appStyle={isThemeDark(savedTheme) ? 'light' : 'dark'}
            />
          )}
          <ImportSourceSheet onSelectSource={handleSelectImportSource} />

          <SettingsImportModeModal
            visible={askModeFor !== null && askModeFor === pendingImportSelection}
            onClose={clearPendingImport}
            onSelectMode={runPendingImport}
          />
          <SettingsImportProgressModal
            visible={importProgress !== null}
            progress={importProgress}
          />
          <SettingsImportSummaryModal
            visible={importSummary !== null}
            source={importSummary?.source ?? null}
            summary={importSummary?.summary ?? null}
            onDone={closeImportSummary}
          />
        </>
      }
      footer={
        <ScopedTheme theme={shownThemeId}>
          <View ref={footerRef} className="gap-1" onLayout={measureVeil}>
            <Button
              variant="primary"
              size="lg"
              // Grows with large text instead of clipping the label.
              className="h-auto min-h-11 py-2"
              onPress={() =>
                navigateOnce(() => {
                  adoptShownTheme();
                  router.push('/onboarding/name');
                })
              }>
              <Text className="text-lg">{t('onboarding.getStarted')}</Text>
            </Button>
            <Button
              variant="link"
              className="h-auto min-h-10 py-1"
              onPress={() => {
                // Autoplay would move on unseen behind the sheet and the import.
                settle();
                void TrueSheet.present(SHEET_NAMES.ONBOARDING_IMPORT);
              }}>
              <Text className="text-sm text-muted-foreground underline text-center">
                {t('onboarding.alreadyHaveAJournalImportIt')}
              </Text>
            </Button>
            {APP_VERSION !== '' && (
              <Text className="text-xs text-muted-foreground text-center">
                {t('onboarding.welcome.version', { version: APP_VERSION })}
              </Text>
            )}
          </View>
        </ScopedTheme>
      }>
      <WelcomeShowStage show={show} logoCenter={logoCenter} cycle={cycle} />
      {/* The dial sits just above Get started; the veil starts at its top. */}
      <ScopedTheme theme={shownThemeId}>
        <View ref={taglineRef} onLayout={measureVeil}>
          <ThemeDial cycle={cycle} />
        </View>
      </ScopedTheme>
    </OnboardingScaffold>
  );
}
