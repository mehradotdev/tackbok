import React, { useState, useRef } from 'react';
import { View, Pressable, Platform, FlatList, Image, ScrollView } from 'react-native';
import { Mic } from 'lucide-react-native';
import { cn } from 'tailwind-variants';
import { MOOD_EMOJI } from '~/constants';
import type { DayGroup, Entry, Asset } from '~/types';
import { useSettingsStore } from '~/lib/settings';
import {
  useTranslation,
  formatLocalizedTime,
  formatLocalizedDate,
  formatLocalizedNumber,
} from '~/lib/i18n';
import { getFullPhotoUri } from '~/lib/photoUtils';
import { useAvailableAttachments } from '~/hooks/useAvailableAttachments';
import { useTagMapping } from '~/hooks/useGratitude';
import { Text } from '~/components/ui/text';
import {
  AnimatedButton,
  type AnimatedButtonHandle,
} from '~/components/ui/animated-button';
import { ImageViewerModal } from '~/components/ImageViewerModal';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { AudioPlayer } from '~/components/AudioPlayer';
import { OtherVersionBadge } from '~/components/OtherVersionBadge';
import { Icon } from '~/components/ui/icon';
import { TimelineDotAnimated } from './TimelineDot';
import { useCoachMarkTarget } from './coachMarkTargets';

// The date pill is a section marker, not content. Uncapped, the largest iOS text sizes wrap
// it onto two lines that fill a third of the screen. A 2x cap keeps short dates on one line
// and long ones (weekday shown, longer locales) much shorter, while staying well above the
// default size. Android's maximum font scale is 2, so only iOS changes. Entry text below
// it scales fully.
const TIMELINE_DATE_MAX_FONT_SCALE = 2;

// ============================================================================
// Types
// ============================================================================

interface ITimelineItemProps {
  dayGroup: DayGroup;
  onEntryPress: (entry: Entry) => void;
  onToggleExpand: () => void;
  onPlaceholderPress?: () => void;
  isExpanded?: boolean;
  /** This day's entries are what the Home tour's entry tip points at. */
  isCoachMarkTarget?: boolean;
}

interface IEntryRowProps {
  entry: Entry;
  onPress: () => void;
  isFirst: boolean;
  isLast: boolean;
  isRTL: boolean;
  timelineEntryLength: number;
  tagMap: ReturnType<typeof useTagMapping>;
  onPhotoPress: (photos: Asset[], index: number) => void;
}

// ============================================================================
// Expanded Entry Row Component
// ============================================================================

function ExpandedEntryRow({
  entry,
  onPress,
  isFirst,
  isLast,
  isRTL = false,
  timelineEntryLength,
  tagMap,
  onPhotoPress,
}: IEntryRowProps) {
  const { t, locale } = useTranslation();
  const time = formatLocalizedTime(new Date(entry.created_at), locale);
  const showTimelineBorders = useSettingsStore((state) => state.showTimelineBorders);

  const tags = (entry.tags ? entry.tags.split(',') : [])
    .filter((id) => id.trim().length > 0)
    .map((id) => tagMap.get(id.trim()))
    .filter((tag): tag is NonNullable<typeof tag> => tag !== undefined)
    .sort((a, b) => a.title.localeCompare(b.title));

  // Only attachments whose files are on disk; the rest are still downloading.
  const { photos, voiceMemos } = useAvailableAttachments(entry.assets);

  return (
    <View
      className={cn(
        'flex-1 flex-row',
        showTimelineBorders && 'border-border border-t-2',
      )}>
      {/* Timeline Column */}
      <View
        className={cn(
          'w-4 items-end h-full z-10',
          showTimelineBorders && 'border-muted-foreground/80',
          showTimelineBorders && 'border-r-2',
          showTimelineBorders &&
            isRTL &&
            Platform.OS === 'ios' &&
            'border-l-2 border-r-0',
        )}>
        {/* The Entry Dot */}
        <View
          className={cn(
            'w-[14px] h-[14px] rounded-full z-10 mt-3.5 right-[-7px] bg-background',
            'border-3 border-foreground/60',
            showTimelineBorders && 'right-[-8px]',
          )}
        />
        {/* Git Commit branch style Timeline. Only show when showTimelineBorders is false */}
        {!showTimelineBorders && (
          <React.Fragment>
            {/* 1. First Entry: Curved branch connector from main timeline (top-right curve) */}
            {isFirst && (
              <View
                className={cn(
                  'absolute left-0 w-4 h-4',
                  'border-t-2 border-border rounded-tr-full border-r-2',
                  isRTL && Platform.OS === 'ios' && 'border-l-2 border-r-0',
                )}
              />
            )}

            {/* 2. Straight vertical line - dynamic top/bottom based on isFirst and isLast */}
            <View
              className={cn(
                'w-0.5 bg-border absolute -right-px',
                // Top position: starts from top for non-first, below the curve for first
                isFirst ? 'top-4' : 'top-0',
                // Bottom position: extends to bottom for non-last, stops at dot for last
                isLast ? 'h-4' : 'bottom-0',
              )}
            />

            {/* 3. Last Entry: Reddit-style curved closer - curves outward to encompass the entry */}
            {isLast && (
              <View
                className={cn(
                  'absolute top-6 bottom-0 w-3',
                  'border-border border-b-2 left-4',
                  'border-l-2 rounded-bl-full',
                  isRTL &&
                    Platform.OS === 'ios' &&
                    'border-r-2 rounded-br-full border-l-0',
                )}
              />
            )}
          </React.Fragment>
        )}
      </View>

      {/* --- Content Column --- */}
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        className="flex-1 flex-col pt-2 pl-0 pb-2 active:bg-active-overlay">
        <View className="flex-col items-start pl-3 pr-2">
          {/* Time & Mood */}
          <Badge
            variant="outline"
            className="self-start -left-3 py-0.5 mb-2 pl-3 pr-2 bg-muted shadow-theme border-(length:--theme-border-width) border-border">
            <Text className="text-sm font-body-bold tracking-wider text-foreground/80">
              {time}
            </Text>
            {entry.mood && <Text className="text-base">{MOOD_EMOJI[entry.mood]}</Text>}
          </Badge>
          <OtherVersionBadge entry={entry} className="mb-1" />

          {/* Title */}
          {entry.text_title && (
            <Text
              className="text-lg font-body-semibold text-foreground"
              numberOfLines={2}>
              {entry.text_title}
            </Text>
          )}

          {/* Content preview */}
          {entry.text_content && (
            <Text
              className="text-base text-foreground"
              numberOfLines={timelineEntryLength}>
              {entry.text_content}
            </Text>
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <View className="flex-row flex-wrap gap-2 mt-2">
              {tags.map((tag) => (
                <Badge
                  key={tag.tag_id}
                  variant="secondary"
                  className="px-2 py-1 rounded-md">
                  <Text className="text-sm text-foreground/70 font-body-bold">
                    #{tag.title}
                  </Text>
                </Badge>
              ))}
            </View>
          )}
        </View>

        {/* Voice memo players */}
        {voiceMemos.length > 0 && (
          <View className="mt-2 pl-3 pr-2 gap-2">
            {voiceMemos.map((memo) => (
              <AudioPlayer key={memo.uri} uri={memo.uri} />
            ))}
          </View>
        )}

        {/* Photos — horizontal scroll thumbnails */}
        {photos.length > 0 && (
          <View className="h-[88px] mt-2 pr-3">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="pl-3 gap-2">
              {photos.map((photo, index) => (
                <Pressable
                  key={photo.uri}
                  onPress={() => onPhotoPress(photos, index)}
                  accessibilityRole="imagebutton"
                  accessibilityLabel={t('entry.photo')}>
                  <Image
                    source={{ uri: getFullPhotoUri(photo.uri) }}
                    className="w-20 h-20 rounded-lg"
                    resizeMode="cover"
                  />
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}
      </Pressable>
    </View>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export const TimelineItem: React.FC<ITimelineItemProps> = ({
  dayGroup,
  onEntryPress,
  onToggleExpand,
  onPlaceholderPress,
  isExpanded: isExpandedProp,
  isCoachMarkTarget = false,
}) => {
  const { t, isRTL, locale } = useTranslation();
  const timelineEntryLength = useSettingsStore((state) => state.timelineEntryLength);
  const showTimelineBorders = useSettingsStore((state) => state.showTimelineBorders);
  const dateIncludesDayOfWeek = useSettingsStore((state) => state.dateIncludesDayOfWeek);
  const tagMap = useTagMapping();
  const animatedButtonRef = useRef<AnimatedButtonHandle>(null);
  const coachMarkTargetRef = useCoachMarkTarget('entry', isCoachMarkTarget);

  // Image Viewer State — single instance shared by both collapsed strip and expanded rows
  const [viewerPhotos, setViewerPhotos] = useState<Asset[]>([]);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [isViewerVisible, setIsViewerVisible] = useState(false);

  const handlePhotoPress = (photos: Asset[], index: number) => {
    setViewerPhotos(photos);
    setViewerIndex(index);
    setIsViewerVisible(true);
  };

  const isExpanded = isExpandedProp ?? dayGroup.isExpanded;

  const formattedDate = formatLocalizedDate(dayGroup.dateStr, t, {
    includeWeekday: dateIncludesDayOfWeek,
  });
  const isToday = dayGroup.isToday ?? false;
  const hasEntries = dayGroup.entries.length > 0;
  const entryCount = formatLocalizedNumber(dayGroup.entries.length, locale);
  // All attachments across the day's entries for the collapsed view (only existing files)
  const { photos: allPhotos, voiceMemos: dayVoiceMemos } = useAvailableAttachments(
    dayGroup.entries.flatMap((e) => e.assets ?? []),
  );
  const hasVoiceMemos = dayVoiceMemos.length > 0;

  const previewText = dayGroup.entries
    .map((e) => e.text_content)
    .filter((text) => text && text.trim().length > 0)
    .join('\n')
    .trim();

  return (
    <View
      className={cn(
        'flex-row w-full',
        showTimelineBorders && 'border-b-2 border-border',
      )}>
      {/* Timeline Column */}
      <View className="w-6 items-end">
        {/* Continuous Line */}
        <View className={cn('w-[4px] bg-foreground absolute top-0 bottom-0')} />

        {/* The Dot */}
        <View className={cn('absolute z-10 mt-5 right-[-8px]')}>
          <TimelineDotAnimated isExpanded={isExpanded} isToday={isToday} />
        </View>
      </View>

      {/* Content Column */}
      <View className="flex-1 flex-col items-start">
        {/* Date Header - Clickable to expand/collapse */}
        <AnimatedButton
          ref={animatedButtonRef}
          variant="outline"
          size="flex"
          onPress={onToggleExpand}
          // The date text is capped, so long-pressing at accessibility sizes shows it full size.
          accessibilityShowsLargeContentViewer
          accessibilityLargeContentTitle={
            hasEntries ? `${formattedDate} (${entryCount})` : formattedDate
          }
          containerClassName={cn('self-start mb-2', 'mt-2')}
          className="bg-muted active:bg-muted py-0.5 pl-3 pr-2 rounded-full border-2 border-transparent shadow-none">
          <Text
            maxFontSizeMultiplier={TIMELINE_DATE_MAX_FONT_SCALE}
            className="text-lg text-foreground font-heading">
            {formattedDate}
            {hasEntries && (
              <Text
                maxFontSizeMultiplier={TIMELINE_DATE_MAX_FONT_SCALE}
                className="text-sm text-muted-foreground font-body-bold">
                {' '}
                ({entryCount})
              </Text>
            )}
            {hasVoiceMemos && ' '}
          </Text>
          {hasVoiceMemos && <Icon as={Mic} className="text-muted-foreground size-4" />}
        </AnimatedButton>

        {/* Placeholder (when expanded and no entries) */}
        {/* Only today and yesterday are shown without entries, each with its own question. */}
        {isExpanded && !hasEntries && !!dayGroup.placeholderText && (
          <Button
            variant="ghost"
            size="flex"
            onPress={onPlaceholderPress}
            className="w-full justify-start">
            <Text className="text-base px-4 pb-4 text-muted-foreground leading-6">
              {dayGroup.placeholderText}
            </Text>
          </Button>
        )}

        {hasEntries && (
          <View ref={coachMarkTargetRef} collapsable={false} className="w-full">
            {/* Entries List (when expanded) */}
            {isExpanded && (
              <View className="w-full p-0 m-0 flex-1">
                {dayGroup.entries.map((entry, index) => (
                  <ExpandedEntryRow
                    key={entry.note_id}
                    entry={entry}
                    onPress={() => onEntryPress(entry)}
                    isRTL={isRTL}
                    isFirst={index === 0}
                    isLast={index === dayGroup.entries.length - 1}
                    timelineEntryLength={timelineEntryLength}
                    tagMap={tagMap}
                    onPhotoPress={handlePhotoPress}
                  />
                ))}
              </View>
            )}

            {/* Entries List Collapsed View (when not expanded and has entries) */}
            {!isExpanded && (
              <Pressable
                onPress={() => animatedButtonRef.current?.simulatePress()}
                accessibilityRole="button"
                className="w-full rounded-lg active:bg-active-overlay">
                {previewText ? (
                  <Text
                    className="text-base px-4 pb-2 text-foreground"
                    numberOfLines={timelineEntryLength}>
                    {previewText}
                  </Text>
                ) : null}

                {/* Collapsed photos — all photos from all entries for this day */}
                {allPhotos.length > 0 && (
                  // h-18 needed to limit height of FlatList
                  <View className="h-18 pr-4">
                    <FlatList
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      data={allPhotos}
                      keyExtractor={(item, idx) => `${item.uri}-${idx}`}
                      contentContainerClassName="gap-2 pb-2 pl-4"
                      onStartShouldSetResponder={() => true}
                      renderItem={({ item: photo, index }) => (
                        <Pressable
                          onPress={() => handlePhotoPress(allPhotos, index)}
                          accessibilityRole="imagebutton"
                          accessibilityLabel={t('entry.photo')}>
                          <Image
                            source={{ uri: getFullPhotoUri(photo.uri) }}
                            className="w-16 h-16 rounded-lg"
                            resizeMode="cover"
                          />
                        </Pressable>
                      )}
                    />
                  </View>
                )}
              </Pressable>
            )}
          </View>
        )}

        <ImageViewerModal
          visible={isViewerVisible}
          initialIndex={viewerIndex}
          photos={viewerPhotos}
          onClose={() => setIsViewerVisible(false)}
        />
      </View>
    </View>
  );
};
