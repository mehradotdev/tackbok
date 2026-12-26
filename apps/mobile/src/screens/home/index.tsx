import { useState, useCallback, useEffect } from 'react';
import { BackHandler } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { startOfDay } from 'date-fns';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { useIsFocused } from 'expo-router/react-navigation';
import { useCSSVariable } from 'uniwind';
import { type Entry } from '~/types';
import { getEntriesForDay, getRandomEntryId } from '~/db/queries';
import { combineDateWithCurrentTime } from '~/lib/utils';
import { useTranslation } from '~/lib/i18n';
import { useGratitudeActionDockScrollBehavior } from '~/hooks/useGratitudeActionDockScrollBehavior';
import { SafeAreaView } from '~/components/ui/safe-area-view';
import { GratitudeDatepickerModal } from '~/components/GratitudeDatepickerModal';
import { toast } from '~/components/ui/toast';
import { useStatusBarOverride } from '~/components/AppStatusBar';
import { useSettingsStore } from '~/lib/settings';
import { useSplashIsDark, useSplashUncovered } from '~/lib/splash';
import { isThemeDark } from '~/lib/theme/themes';
import { statusBarStyleFor } from '~/lib/theme/statusBarStyle';
import { Header } from './Header';
import { SnowLedge } from './HeaderSnow';
import { useHeaderWinter, useSnowOnReturn } from './header-winter';
import { SearchResults } from './SearchResults';
import { GratitudeTimeline } from './GratitudeTimeline';
import { HomeSceneFrame } from './HomeSceneFrame';
import { GratitudeActionDock } from './GratitudeActionDock';
import { HomeCoachMarks } from './HomeCoachMarks';
import { FestivePrompt } from './FestivePrompt';
import { StoreUpdatePrompt } from './StoreUpdatePrompt';
import { PetInteractionProvider } from '~/components/backdrops/PetInteraction';

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  // On Home the status bar sits on the header bar, so its icons follow the
  // header title rather than the theme's light/dark variant (#312).
  const appBarStyle = isThemeDark(useSettingsStore((s) => s.theme)) ? 'light' : 'dark';
  const headerForeground = useCSSVariable('--color-header-foreground');
  const homeBarStyle = statusBarStyleFor(headerForeground, appBarStyle);
  const focused = useIsFocused();
  const winter = useHeaderWinter();
  useSnowOnReturn(focused);
  // The launch animation keeps its own icons: light over the black frame, then
  // the theme's over its background until it fades out.
  const splashIsDark = useSplashIsDark();
  const splashUncovered = useSplashUncovered();
  const iosBarStyle = splashIsDark
    ? 'light'
    : splashUncovered
      ? homeBarStyle
      : appBarStyle;
  // The root AppStatusBar applies it (Android has a single writer that way).
  useEffect(() => {
    if (!focused) return;
    useStatusBarOverride.setState({ style: homeBarStyle });
    return () => useStatusBarOverride.setState({ style: null });
  }, [focused, homeBarStyle]);
  const {
    isExpanded: isActionDockExpanded,
    onToggle: handleActionDockToggle,
    onScroll: handleTimelineScroll,
    onScrollBeginDrag: handleTimelineScrollBeginDrag,
  } = useGratitudeActionDockScrollBehavior();

  const handleGratitudeDatepickerPress = useCallback(
    async (date: Date) => {
      const dateStart = startOfDay(date);
      const dateMs = dateStart.getTime();

      const navigateToNewEntry = () => {
        const entryDate = combineDateWithCurrentTime(dateStart);
        router.push({
          pathname: '/gratitudeEntry',
          params: { dateMs: entryDate.getTime().toString() },
        });
      };

      try {
        // Check if entries exist for this date
        const entries = await getEntriesForDay(dateMs);

        if (entries.length > 0) {
          // Has entries - go to date entries page
          router.push({
            pathname: '/dateEntries/[dateMs]',
            params: { dateMs: dateMs.toString() },
          });
        } else {
          // No entries - go directly to new entry
          navigateToNewEntry();
        }
      } catch (error) {
        console.error('Failed to fetch entries for date:', error);
        toast.error(t('dateEntries.somethingWentWrongCreatingNewEntry'));
        // Fallback: navigate to new entry anyway so user isn't blocked
        navigateToNewEntry();
      }
    },
    [router, t],
  );

  const handleRandomEntryPress = useCallback(async () => {
    try {
      const noteId = await getRandomEntryId();
      // The button can outlive the last entry via a stale cached count
      if (!noteId) {
        toast.error(t('common.unknownError'));
        return;
      }
      router.push({
        pathname: '/gratitudeEntry/[noteId]',
        params: { noteId },
      });
    } catch (error) {
      console.error('Failed to open a random entry:', error);
      toast.error(t('common.unknownError'));
    }
  }, [router, t]);

  const handleSearchPress = () => {
    setIsSearchMode(true);
    setSearchQuery('');
    setSelectedTagIds([]);
  };

  const handleBackPress = useCallback(() => {
    setIsSearchMode(false);
    setSearchQuery('');
    setSelectedTagIds([]);
  }, []);

  // Search is state on this screen, not a route, so Android's Back would
  // otherwise leave the app.
  useFocusEffect(
    useCallback(() => {
      if (!isSearchMode) return;
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        handleBackPress();
        return true;
      });
      return () => subscription.remove();
    }, [isSearchMode, handleBackPress]),
  );

  const handleEntryPress = (entry: Entry) => {
    router.push({
      pathname: '/gratitudeEntry/[noteId]',
      params: { noteId: entry.note_id },
    });
  };

  const handleAddEntry = useCallback(
    (dateMs: number) => {
      const entryDate = combineDateWithCurrentTime(new Date(dateMs));
      router.push({
        pathname: '/gratitudeEntry',
        params: { dateMs: entryDate.getTime().toString() },
      });
    },
    [router],
  );

  /** Add a new entry for today */
  const handleAddTodayEntry = useCallback(() => {
    const now = new Date();
    router.push({
      pathname: '/gratitudeEntry',
      params: { dateMs: now.getTime().toString() },
    });
  }, [router]);

  return (
    <SafeAreaView className="flex-1 w-full bg-header" edges={['top', 'left', 'right']}>
      {/* iOS release builds take this screen's native-stack option, which stays
          set after it changes, so it is always rendered. */}
      {process.env.EXPO_OS === 'ios' && (
        <Stack.Screen options={{ statusBarStyle: iosBarStyle }} />
      )}
      <Header
        isSearchMode={isSearchMode}
        onSearchPress={handleSearchPress}
        onBackPress={handleBackPress}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        selectedTagIds={selectedTagIds}
        onTagsChange={setSelectedTagIds}
      />
      {winter.ledge && !isSearchMode && <SnowLedge />}

      {isSearchMode ? (
        <KeyboardAvoidingView
          keyboardVerticalOffset={0}
          behavior="padding"
          className="flex-1 w-full">
          <SearchResults
            searchQuery={searchQuery}
            selectedTagIds={selectedTagIds}
            onEntryPress={handleEntryPress}
          />
        </KeyboardAvoidingView>
      ) : (
        <PetInteractionProvider>
          <HomeSceneFrame>
            <GratitudeTimeline
              onEntryPress={handleEntryPress}
              onAddEntry={handleAddEntry}
              onScroll={handleTimelineScroll}
              onScrollBeginDrag={handleTimelineScrollBeginDrag}
            />

            <GratitudeActionDock
              isExpanded={isActionDockExpanded}
              onToggle={handleActionDockToggle}
              onAddEntry={handleAddTodayEntry}
              onPickDate={() => setShowDatePicker(true)}
            />

            <GratitudeDatepickerModal
              visible={showDatePicker}
              onClose={() => setShowDatePicker(false)}
              onDateSelect={handleGratitudeDatepickerPress}
              onRandomSelect={handleRandomEntryPress}
            />
          </HomeSceneFrame>
        </PetInteractionProvider>
      )}

      {!isSearchMode && <HomeCoachMarks />}
      {!isSearchMode && <FestivePrompt />}
      <StoreUpdatePrompt blocked={isSearchMode || showDatePicker} />
    </SafeAreaView>
  );
}
