import React from 'react';
import { HeaderGreeting, HeaderMotion, useHeaderGreeting } from './header-greeting';
import { useCoachMarkTarget } from './coachMarkTargets';
import { TITLE_COPY_PROPS, useTitleHat } from './TitleHat';
import { HeaderSnowfall } from './HeaderSnow';
import { useHeaderWinter } from './header-winter';
import { View, ScrollView } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import Constants from 'expo-constants';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Cloud,
  CloudDownload,
  CloudOff,
  CloudUpload,
  Search,
} from 'lucide-react-native';
import { cn } from 'tailwind-variants';
import { BAR_MAX_FONT_SCALE } from '~/constants';
import { useTranslation } from '~/lib/i18n';
import { useTags } from '~/hooks/useGratitude';
import { Icon } from '~/components/ui/icon';
import { Text } from '~/components/ui/text';
import { Input } from '~/components/ui/input';
import { Button } from '~/components/ui/button';
import { SpinningRefreshIcon } from '~/components/ui/spinning-refresh-icon';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { SettingsBottomSheet } from '~/components/SettingsBottomSheet';
import { useCloudSyncSnapshot } from '~/lib/cloudSync/ui';
import { statusLabel } from '~/screens/cloudBackup/copy';

// Brand marker for the beta app variant; intentionally untranslated.
const IS_BETA_BUILD = Constants.expoConfig?.extra?.appVariant === 'beta';
let betaBadgeHidden = false;

/** Dev setup (#219): hides the badge for this launch, for screenshots. */
export function hideBetaBadge() {
  betaBadgeHidden = true;
}

interface IHeaderProps {
  isSearchMode?: boolean;
  onSearchPress: () => void;
  onBackPress: () => void;
  searchQuery?: string;
  onSearchQueryChange: (text: string) => void;
  selectedTagIds?: string[];
  onTagsChange?: (tagIds: string[]) => void;
}

export const Header: React.FC<IHeaderProps> = ({
  isSearchMode = false,
  onSearchPress,
  onBackPress,
  searchQuery = '',
  onSearchQueryChange,
  selectedTagIds = [],
  onTagsChange,
}) => {
  const greetingState = useHeaderGreeting(isSearchMode);
  const motion = {
    progress: greetingState.progress,
    reducedMotion: greetingState.reducedMotion,
    active: greetingState.active,
  };
  const router = useRouter();
  const { t, isRTL } = useTranslation();
  const { snapshot } = useCloudSyncSnapshot();
  const titleHat = useTitleHat(isRTL);
  const winter = useHeaderWinter();
  const titleProps = {
    variant: 'h2',
    numberOfLines: 1,
    maxFontSizeMultiplier: BAR_MAX_FONT_SCALE,
    className: 'shrink text-header-foreground font-heading',
    children: t('common.tackbok'),
  } as const;
  const { data: allTags } = useTags();
  // Only once the launch greeting has brought the controls in; until then the
  // tip uses its fixed spot and finds the button when it appears.
  const searchTargetRef = useCoachMarkTarget('search', !isSearchMode && !motion.active);
  const safeTags = allTags || [];
  const showTagFilter = isSearchMode && safeTags.length > 0;
  const syncIsActive = snapshot.status === 'syncing' || snapshot.status === 'restoring';
  const syncIsUpToDate =
    !syncIsActive &&
    snapshot.status !== 'warning' &&
    snapshot.status !== 'paused' &&
    snapshot.status !== 'queued' &&
    snapshot.queuedCount === 0;
  // Photos and voice notes still coming from the backup; nothing to upload.
  const downloadsOnly =
    snapshot.status === 'queued' &&
    snapshot.queuedCount === 0 &&
    snapshot.pendingDownloadCount > 0;
  const cloudStatusLabel = t('cloud.googleDriveStatus', {
    status: downloadsOnly
      ? t('cloud.photosAndVoiceNotesToDownloadCount', {
          number: snapshot.pendingDownloadCount,
        })
      : statusLabel(snapshot.status, t),
  });

  if (isSearchMode) {
    return (
      <View className="w-full bg-header">
        {/* Search Input Row */}
        <View className="flex-row w-full items-center justify-between px-safe-or-4 py-2">
          {/* Back Button */}
          <Button
            className="p-1"
            onPress={onBackPress}
            variant="ghost"
            accessibilityLabel={t('common.back')}>
            <Icon
              as={isRTL ? ArrowRight : ArrowLeft}
              className="text-header-foreground"
            />
          </Button>

          {/* Search Input */}
          <View className="flex-1 mx-3">
            <Input
              className="bg-background border-(length:--theme-border-width) border-header-foreground/30 rounded-lg px-3 py-2 text-foreground"
              placeholder={t('search.searchGratitudeLogs')}
              value={searchQuery}
              onChangeText={onSearchQueryChange}
              autoFocus
              returnKeyType="search"
            />
          </View>

          {/* Search Icon (decorative) */}
          <View className="p-1">
            <Icon as={Search} className="text-header-foreground" />
          </View>
        </View>

        {/* Tag Filter using ToggleGroup */}
        {showTagFilter && (
          <View className="pb-2 px-safe-or-4">
            <ScrollView
              horizontal
              keyboardShouldPersistTaps="handled"
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2">
              <ToggleGroup
                type="multiple"
                layout="pills"
                variant="outline"
                size="xs"
                value={selectedTagIds}
                onValueChange={(value) => onTagsChange?.(value)}>
                {safeTags.map((tag) => (
                  <ToggleGroupItem
                    key={tag.tag_id}
                    value={tag.tag_id}
                    className={cn(
                      'border',
                      selectedTagIds.includes(tag.tag_id)
                        ? 'bg-header-foreground border-header-foreground'
                        : 'bg-header/20 border-header-foreground/30',
                    )}>
                    <Text
                      className={cn(
                        'text-sm font-body-medium',
                        selectedTagIds.includes(tag.tag_id)
                          ? 'text-header'
                          : 'text-header-foreground',
                      )}>
                      #{tag.title}
                    </Text>
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </ScrollView>
          </View>
        )}
      </View>
    );
  }

  return (
    <View
      onLayout={greetingState.onLayout}
      className="relative w-full overflow-hidden bg-header">
      {winter.snow && <HeaderSnowfall />}
      <View
        pointerEvents={motion.active ? 'none' : 'auto'}
        accessibilityElementsHidden={motion.active}
        importantForAccessibility={motion.active ? 'no-hide-descendants' : 'auto'}
        className="relative flex-row w-full items-center justify-between px-safe-or-4 py-2">
        <HeaderMotion {...motion} index={0}>
          {/* Search Button */}
          <View ref={searchTargetRef} collapsable={false}>
            <Button
              className="p-1"
              onPress={onSearchPress}
              variant="ghost"
              accessibilityLabel={t('search.search')}>
              <Icon as={Search} className="text-header-foreground" />
            </Button>
          </View>
        </HeaderMotion>
        <View
          pointerEvents="none"
          onLayout={titleHat.onAreaLayout}
          className="absolute left-0 right-0 items-center">
          <HeaderMotion {...motion} index={1} className="items-center w-full">
            <View className="flex-row items-start max-w-[42%]">
              <Text
                {...titleProps}
                adjustsFontSizeToFit
                onLayout={titleHat.onLayout}
                onTextLayout={titleHat.onTextLayout}
              />
              {IS_BETA_BUILD && !betaBadgeHidden && (
                <Text
                  maxFontSizeMultiplier={BAR_MAX_FONT_SCALE}
                  className="shrink-0 ms-0.5 mt-1 text-xs leading-4 tracking-wider text-header-foreground font-body-semibold">
                  BETA
                </Text>
              )}
              {titleHat.onCopyTextLayout && (
                <Text
                  {...titleProps}
                  {...TITLE_COPY_PROPS}
                  onTextLayout={titleHat.onCopyTextLayout}
                />
              )}
              {titleHat.hat}
            </View>
          </HeaderMotion>
        </View>

        <HeaderMotion
          {...motion}
          index={2}
          className="flex-row items-center gap-1 md:gap-4">
          {(snapshot.configured || snapshot.status === 'warning') && (
            <Button
              className="p-1"
              variant="ghost"
              onPress={() => router.push('/cloud-backup' as Href)}
              // Same wording as the Settings row.
              accessibilityLabel={cloudStatusLabel}
              accessibilityShowsLargeContentViewer
              accessibilityLargeContentTitle={cloudStatusLabel}>
              {syncIsActive ? (
                <SpinningRefreshIcon className="text-header-foreground size-5" />
              ) : (
                <View className="relative size-6">
                  <Icon
                    as={
                      snapshot.status === 'warning'
                        ? AlertTriangle
                        : snapshot.status === 'paused'
                          ? CloudOff
                          : downloadsOnly
                            ? CloudDownload
                            : snapshot.status === 'queued' || snapshot.queuedCount > 0
                              ? CloudUpload
                              : Cloud
                    }
                    className="text-header-foreground size-6"
                    strokeWidth={2.5}
                  />
                  {syncIsUpToDate && (
                    <View
                      className="absolute -right-1 -bottom-2 size-3 items-center justify-center rounded-full border border-background bg-background"
                      accessible={false}
                      importantForAccessibility="no-hide-descendants">
                      <Icon
                        as={Check}
                        className="size-2.5 text-foreground"
                        strokeWidth={3.5}
                      />
                    </View>
                  )}
                </View>
              )}
              {snapshot.queuedCount > 0 && (
                // min-h, not a fixed height or line height: Android scales a
                // set lineHeight past maxFontSizeMultiplier, and Appearance →
                // Large text adds 2 px, so the pill grows to fit instead.
                <View className="absolute -right-0.5 -top-0.5 min-w-4 min-h-4 rounded-full bg-destructive items-center justify-center px-0.5">
                  <Text
                    maxFontSizeMultiplier={BAR_MAX_FONT_SCALE}
                    className="text-[10px] text-destructive-foreground font-body-bold">
                    {snapshot.queuedCount > 9 ? '9+' : snapshot.queuedCount}
                  </Text>
                </View>
              )}
            </Button>
          )}
          <SettingsBottomSheet cloudConfigured={snapshot.configured} />
        </HeaderMotion>
      </View>
      <HeaderGreeting {...greetingState} />
    </View>
  );
};
