import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import type { NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import {
  ActivityIndicator,
  Dimensions,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable } from 'uniwind';
import { format, subDays, startOfDay } from 'date-fns';
import { LegendList } from '@legendapp/list/react-native';
import {
  type DayGroup,
  type MilestoneItem,
  type TimelineListItem,
  type Entry,
} from '~/types';
import { useTranslation } from '~/lib/i18n';
import { gratitudeDockHeight } from './gratitude-dock-layout';
import { useEntriesGroupByDate, useTagMapping } from '~/hooks/useGratitude';
import { Text } from '~/components/ui/text';
import { TimelineItem } from './GratitudeTimelineItem';
import { GratitudeMilestone, isMilestone } from './GratitudeMilestone';
import { ThemeBackdrop } from '~/components/backdrops/ThemeBackdrop';
import {
  clearHomeSceneRect,
  setHomeSceneRect,
} from '~/components/backdrops/home-scene-rect';
import { useSplashActive } from '~/lib/splash';
import { CloudRestoreCard } from './CloudRestoreCard';
import { ConflictNoticeCard } from './ConflictNoticeCard';
import { SampleEntriesBanner } from './SampleEntriesBanner';
import { useHomeSyncRefresh } from './useHomeSyncRefresh';

interface IGratitudeTimelineProps {
  onEntryPress: (entry: Entry) => void;
  onAddEntry?: (dateMs: number) => void;
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  onScrollBeginDrag?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
}

const EMPTY_GROUPS = new Map<number, Entry[]>();

// Type guard to check if an item is a milestone
function isMilestoneItem(item: TimelineListItem): item is MilestoneItem {
  return 'type' in item && item.type === 'milestone';
}

// Type guard to check if an item is a day group
function isDayGroupItem(item: TimelineListItem): item is DayGroup {
  return 'dateMs' in item && 'entries' in item;
}

export const GratitudeTimeline: React.FC<IGratitudeTimelineProps> = ({
  onEntryPress,
  onAddEntry,
  onScroll,
  onScrollBeginDrag,
}) => {
  const { t } = useTranslation();
  const rootRef = useRef<React.ComponentRef<typeof View>>(null);
  // Without the timeline (search, onboarding) a pushed scene fills its screen.
  useEffect(() => () => clearHomeSceneRect(rootRef), []);
  const measureScene = useCallback(() => {
    rootRef.current?.measureInWindow((x, y, width, height) => {
      // Unmounted while measuring: leave the rect cleared.
      if (!rootRef.current) return;
      const window = Dimensions.get('window');
      setHomeSceneRect(
        {
          x,
          y,
          width,
          height,
          windowWidth: window.width,
          windowHeight: window.height,
        },
        rootRef,
      );
    });
  }, []);
  // Turning a phone from one landscape side to the other moves the cutout inset
  // across without a new layout here.
  const { left: leftInset } = useSafeAreaInsets();
  useEffect(measureScene, [measureScene, leftInset]);
  const [viewportHeight, setViewportHeight] = useState(0);
  // Reveal the lower backdrop in every theme, with clearance for the tallest dock.
  const footerHeight = Math.max(
    gratitudeDockHeight(true) + 28,
    viewportHeight * 0.45 + 24,
  );
  const today = startOfDay(new Date());
  const yesterday = subDays(today, 1);
  const todayMs = today.getTime();
  const yesterdayMs = yesterday.getTime();
  const { data, error } = useEntriesGroupByDate();
  const tagMap = useTagMapping();
  const [foregroundColor, headerColor, headerForegroundColor] = useCSSVariable([
    '--color-foreground',
    '--color-header',
    '--color-header-foreground',
  ]);
  // Pull to sync, only with a cloud backup connected.
  const syncRefresh = useHomeSyncRefresh();
  // Creating the backdrop's canvas during the launch animation stalls its zoom
  // for 150–300 ms on slower Android phones, so the scene fades in after it.
  const splashActive = useSplashActive((s) => s.active);

  // Track expanded state for each day group
  const [expandedDays, setExpandedDays] = useState<Set<number>>(
    new Set([todayMs, yesterdayMs]),
  );

  // Use safe defaults when data is null
  const groups = data ?? EMPTY_GROUPS;
  const totalContentDays = groups.size;

  // Convert to DayGroup array and apply view state
  const dayGroups = useMemo<DayGroup[]>(() => {
    return Array.from(groups).map(([dateMs, entries]) => ({
      dateMs,
      dateStr: format(new Date(dateMs), 'yyyy-MM-dd'),
      entries,
      isExpanded: false, // Default to false, controlled via extraData
      isToday: dateMs === todayMs,
      isYesterday: dateMs === yesterdayMs,
    }));
  }, [groups, todayMs, yesterdayMs]);

  // Add placeholder groups for today and yesterday if they don't exist
  const finalDayGroups = useMemo(() => {
    const hasToday = groups.has(todayMs);
    const hasYesterday = groups.has(yesterdayMs);

    // If we have both, no need to copy, just use dayGroups
    if (hasToday && hasYesterday) {
      return dayGroups;
    }

    const result = [...dayGroups];

    if (!hasToday) {
      result.unshift({
        dateMs: todayMs,
        dateStr: format(today, 'yyyy-MM-dd'),
        entries: [],
        isExpanded: false,
        isToday: true,
        placeholderText: t('gratitude.whatAreYouGratefulForToday'),
      });
    }

    if (!hasYesterday) {
      result.splice(1, 0, {
        dateMs: yesterdayMs,
        dateStr: format(yesterday, 'yyyy-MM-dd'),
        entries: [],
        isExpanded: false,
        isYesterday: true,
        placeholderText: t('gratitude.whatWereYouGratefulForYesterday'),
      });
    }

    return result;
  }, [dayGroups, groups, todayMs, yesterdayMs, today, yesterday, t]);

  // Insert milestones
  const finalList: TimelineListItem[] = useMemo(() => {
    const result: TimelineListItem[] = [];
    let processedDays = 0;

    finalDayGroups.forEach((group) => {
      // Every stored entry day counts, including seeded/imported entries. Only
      // synthetic today/yesterday placeholders have no entries.
      const hasContent = group.entries.length > 0;

      const remainingDays = totalContentDays - processedDays;

      if (hasContent && isMilestone(remainingDays)) {
        result.push({
          type: 'milestone',
          milestoneDays: remainingDays,
        });
      }

      result.push(group);
      if (hasContent) {
        processedDays += 1;
      }
    });

    // Add day 0 milestone at the end which is always last
    result.push({
      type: 'milestone',
      milestoneDays: 0,
      isLast: true,
    });

    return result;
  }, [finalDayGroups, totalContentDays]);

  // The Home tour's entry tip points at the newest day with entries.
  const coachMarkDateMs = finalDayGroups.find(
    (group) => group.entries.length > 0,
  )?.dateMs;

  const toggleDayExpanded = (dateMs: number) => {
    setExpandedDays((prev) => {
      const next = new Set(prev);
      if (next.has(dateMs)) {
        next.delete(dateMs);
      } else {
        next.add(dateMs);
      }
      return next;
    });
  };

  if (!data) {
    if (error) {
      return (
        <View className="flex-1 items-center justify-center px-4">
          <Text className="text-center text-red-600 mb-2">
            {t('gratitude.failedToLoadEntries')}
          </Text>
          <Text className="text-center text-gray-500">
            {error?.message || t('common.unknownError')}
          </Text>
        </View>
      );
    }
    // Home's header and dock stay usable while the timeline loads. The spinner
    // appears only if loading takes a moment, so a quick load never flashes it.
    return (
      <View className="flex-1 w-full items-center justify-center bg-background">
        <Animated.View entering={FadeIn.delay(400)}>
          <ActivityIndicator
            size="large"
            color={foregroundColor as string}
            accessibilityLabel={t('dateEntries.loading')}
          />
        </Animated.View>
      </View>
    );
  }

  return (
    <View
      ref={rootRef}
      className="flex-1 bg-background w-full"
      onLayout={(event) => {
        setViewportHeight(event.nativeEvent.layout.height);
        measureScene();
      }}>
      {!splashActive && (
        <Animated.View
          entering={FadeIn.duration(300)}
          pointerEvents="none"
          style={StyleSheet.absoluteFill}>
          <ThemeBackdrop celebrate underHeader surface />
        </Animated.View>
      )}
      <LegendList
        recycleItems={true}
        data={finalList}
        getItemType={(item) => (isMilestoneItem(item) ? 'milestone' : 'dayGroup')}
        estimatedItemSize={180}
        extraData={[expandedDays, tagMap, coachMarkDateMs]}
        keyExtractor={(item) =>
          isMilestoneItem(item)
            ? `milestone-${item.milestoneDays}`
            : isDayGroupItem(item)
              ? `day-${item.dateMs}`
              : 'unknown'
        }
        renderItem={({ item }) =>
          isMilestoneItem(item) ? (
            <GratitudeMilestone milestone={item} />
          ) : isDayGroupItem(item) ? (
            <TimelineItem
              dayGroup={item}
              onEntryPress={onEntryPress}
              onToggleExpand={() => toggleDayExpanded(item.dateMs)}
              onPlaceholderPress={() => onAddEntry?.(item.dateMs)}
              isExpanded={expandedDays.has(item.dateMs)}
              isCoachMarkTarget={item.dateMs === coachMarkDateMs}
            />
          ) : null
        }
        ListHeaderComponent={
          <>
            <CloudRestoreCard />
            <ConflictNoticeCard />
            <SampleEntriesBanner />
          </>
        }
        ListFooterComponent={<View style={{ height: footerHeight }} />}
        contentContainerClassName="pb-4"
        refreshControl={
          <RefreshControl
            enabled={syncRefresh.enabled}
            refreshing={syncRefresh.refreshing}
            onRefresh={syncRefresh.onRefresh}
            // iOS has no `enabled`: without a backup its spinner is hidden and a
            // pull does nothing. With one, it is drawn bare over the backdrop
            // like the loading spinner above, and lower so it sits mid-gap
            // rather than against the header. Android draws it on a disc in the
            // header's colours.
            tintColor={syncRefresh.enabled ? (foregroundColor as string) : 'transparent'}
            progressViewOffset={process.env.EXPO_OS === 'ios' ? 32 : undefined}
            colors={[headerForegroundColor as string]}
            progressBackgroundColor={headerColor as string}
          />
        }
        onScroll={onScroll}
        onScrollBeginDrag={onScrollBeginDrag}
        scrollEventThrottle={16}
      />
    </View>
  );
};
