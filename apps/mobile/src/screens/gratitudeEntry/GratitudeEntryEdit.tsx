import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Keyboard,
  ActivityIndicator,
  Pressable,
  type LayoutChangeEvent,
  type TextInputInstance,
} from 'react-native';
import {
  KeyboardAwareScrollView,
  useReanimatedKeyboardAnimation,
  useKeyboardState,
} from 'react-native-keyboard-controller';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { randomUUID } from 'expo-crypto';
import { format } from 'date-fns';
import { useNavigation, usePreventRemove } from 'expo-router';
import { useCSSVariable } from 'uniwind';
import { Clock, FilePenLine, Plus, Shuffle, X } from 'lucide-react-native';
import { TrueSheet } from '@lodev09/react-native-true-sheet';
import { cn } from 'tailwind-variants';
import {
  BAR_MAX_FONT_SCALE,
  MODAL_CLOSE_DELAY,
  MOOD_EMOJI_MAX_FONT_SCALE,
  MOOD_OPTIONS,
  MAX_PHOTOS_PER_ENTRY,
  MAX_VOICE_MEMOS_PER_ENTRY,
  SHEET_NAMES,
} from '~/constants';
import { AssetType, type Entry, type Mood, type Asset } from '~/types';
import {
  useTranslation,
  formatLocalizedTime,
  formatLocalizedDate,
  formatTimeLabel,
} from '~/lib/i18n';
import { filterExistingPhotos, filterUnavailableAttachments } from '~/lib/photoUtils';
import { attachmentsToSave } from '~/lib/entryAttachments';
import { addReceivedImage, type ReceivedImage } from '~/lib/clipboardPhoto';
import { filterExistingVoiceMemos } from '~/lib/voiceMemoUtils';
import {
  useCreateEntryWithAchievement,
  useCustomPrompts,
  useUpsertEntry,
  useTagMapping,
} from '~/hooks/useGratitude';
import { useBarTextShrinkToFit } from '~/hooks/useBarTextShrinkToFit';
import { usePhotoSession } from '~/hooks/usePhotoSession';
import { useVoiceMemoSession } from '~/hooks/useVoiceMemoSession';
import { useWorksheetTemplate } from '~/hooks/useWorksheetTemplate';
import { useSettingsStore } from '~/lib/settings';
import { track, toCharBucket } from '~/lib/analytics';
import { getJournalPromptTitlePool } from '~/lib/journalPrompts';
import { Text } from '~/components/ui/text';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Textarea } from '~/components/ui/textarea';
import { Badge } from '~/components/ui/badge';
import { toast } from '~/components/ui/toast';
import { HeaderLine } from '~/components/HeaderLine';
import { PolaroidPhoto } from '~/components/PolaroidPhoto';
import {
  ImageReceivingInput,
  type ReceivedImageRejection,
} from '~/components/ImageReceivingInput';
import { AudioPlayer } from '~/components/AudioPlayer';
import { PendingAttachmentsNote } from '~/components/PendingAttachmentsNote';
import {
  AlertDialog,
  AlertDialogDestructiveAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '~/components/ui/alert-dialog';
import { DateSelectDropdown } from '~/components/DateSelectDropdown';
import { TimePickerModal } from '~/components/TimePickerModal';
import { FloatingActionDock } from './FloatingActionDock';
import { getCenteredTitleInset } from './header-layout';
import { MoodModal } from './MoodModal';
import { PromptLibraryModal } from './PromptLibraryModal';
import { TagsModal } from './TagsModal';
import { VoiceMemoModal } from './VoiceMemoModal';
import { AddPhotoModal } from './AddPhotoModal';
import { WorksheetTemplateModal } from './WorksheetTemplateModal';

interface GratitudeEntryEditProps {
  initialEntry?: Entry | null;
  initialDateMs?: number;
  /**
   * Pre-seeds the prompt title for a new entry (e.g. the prompt shown in the
   * tapped reminder notification). Takes precedence over the random auto-fill
   * and counts as a pristine value for unsaved-changes detection.
   */
  initialPromptTitle?: string;
  onSaveSuccess: () => void;
  onCancel: () => void;
  onPhotoPress: (photos: Asset[], index: number) => void;
}

const areArraysEqual = (a: string[], b: string[]) => {
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  return b.every((item) => setA.has(item));
};

/**
 * Thin gate over the edit form. The title auto-fill needs the custom prompt
 * pool at mount (state initializers only run once), so when the settings
 * require custom prompts we hold rendering until that local SQLite read
 * resolves — milliseconds, hidden by the push animation. On query error we
 * proceed anyway; the pool builder falls back to built-in prompts.
 */
export function GratitudeEntryEdit(props: GratitudeEntryEditProps) {
  const { journalPromptsMode } = useSettingsStore();
  const { isPending } = useCustomPrompts();

  const willAutoFill =
    !props.initialEntry && !props.initialPromptTitle && journalPromptsMode !== 'off';
  const needsCustomPrompts =
    journalPromptsMode === 'custom' || journalPromptsMode === 'all';

  if (willAutoFill && needsCustomPrompts && isPending) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <GratitudeEntryEditForm {...props} />;
}

function GratitudeEntryEditForm({
  initialEntry,
  initialDateMs,
  initialPromptTitle,
  onSaveSuccess,
  onCancel,
  onPhotoPress,
}: GratitudeEntryEditProps) {
  const tagMap = useTagMapping();
  const { t, locale } = useTranslation();
  const navigation = useNavigation();
  const { journalPromptsMode, journalFocusAreas } = useSettingsStore();

  const { data: customPromptList = [] } = useCustomPrompts();
  const customPromptTitles = useMemo(
    () => customPromptList.map((prompt) => prompt.title),
    [customPromptList],
  );
  const { resolvedWorksheetTemplate } = useWorksheetTemplate();
  const isKeyboardVisible = useKeyboardState((state) => state.isVisible);
  const { height: keyboardHeight } = useReanimatedKeyboardAnimation();
  const [mutedForegroundColor, foregroundColor] = useCSSVariable([
    '--color-muted-foreground',
    '--color-foreground',
  ]);

  // Mutations
  const upsertEntryMutation = useUpsertEntry();
  const createEntryMutation = useCreateEntryWithAchievement();
  const isSaving = useRef(false);

  // Keyboard animation for floating dock positioning (avoids iOS touch issues with KeyboardStickyView)
  const floatingDockStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: keyboardHeight.value }],
  }));

  // Initialize state
  const isNewEntry = !initialEntry;
  const initialTags = initialEntry?.tags
    ? initialEntry.tags.split(',').filter((tag) => tag.length > 0)
    : [];
  const initialPhotos = filterExistingPhotos(initialEntry?.assets ?? null);
  const initialVoiceMemos = filterExistingVoiceMemos(initialEntry?.assets ?? null);
  // Attachments still downloading are not editable here, but saving keeps them.
  // Read once: one that finishes downloading mid-edit must not be dropped.
  const [unavailableAttachments] = useState(() =>
    filterUnavailableAttachments(initialEntry?.assets ?? null),
  );
  const unavailablePhotoCount = unavailableAttachments.filter(
    (asset) => asset.type === AssetType.IMAGE,
  ).length;
  const unavailableVoiceMemoCount = unavailableAttachments.length - unavailablePhotoCount;

  // Lazy initializers: Date.now()/Math.random() are impure and must not run
  // on re-renders (react-hooks/purity) — inside an initializer they run once.
  const [timestamp, setTimestamp] = useState(
    () => initialEntry?.created_at ?? initialDateMs ?? Date.now(),
  );
  const [title, setTitle] = useState(() => {
    if (initialEntry?.text_title) return initialEntry.text_title;
    // A prompt handed in from outside (reminder notification tap) wins over
    // the random auto-fill.
    if (initialPromptTitle) return initialPromptTitle;
    if (!isNewEntry || journalPromptsMode === 'off') return '';
    // Auto-fill a prompt title per settings. The gate component guarantees
    // custom prompts are loaded by now when the mode needs them.
    const pool = getJournalPromptTitlePool({
      mode: journalPromptsMode,
      focusAreas: journalFocusAreas,
      customPromptTitles: customPromptList.map((prompt) => prompt.title),
      t,
    });
    return pool.length > 0 ? (pool[Math.floor(Math.random() * pool.length)] ?? '') : '';
  });
  const [content, setContent] = useState(initialEntry?.text_content || '');
  const [mood, setMood] = useState<Mood | null>(initialEntry?.mood || null);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(initialTags);
  const [showUnsavedChangesConfirm, setShowUnsavedChangesConfirm] = useState(false);

  const [isAddPhotoVisible, setIsAddPhotoVisible] = useState(false);
  const [isTimePickerVisible, setIsTimePickerVisible] = useState(false);
  const [isTitleFocused, setIsTitleFocused] = useState(false);
  const [isContentFocused, setIsContentFocused] = useState(false);
  const titleInputRef = useRef<TextInputInstance>(null);
  const contentInputRef = useRef<TextInputInstance>(null);
  const hasPromptTitle = title.length > 0;
  // For analytics only, as yes/no: the last prompt the user picked here, and the
  // worksheet they added. The texts themselves are never sent.
  const chosenPrompt = useRef<string | null>(null);
  const appliedWorksheet = useRef<string | null>(null);

  // Auto-open mood modal for new entries (run once on mount).
  // We wait for 'transitionEnd' so iOS doesn't throw "No presenting view
  // controller found" while the navigation push animation is still running.
  useEffect(() => {
    if (!isNewEntry) return;
    const unsubscribe = navigation.addListener('transitionEnd' as any, () => {
      TrueSheet.present(SHEET_NAMES.MOOD);
      unsubscribe(); // fire once, then clean up
    });
    return unsubscribe;
  }, [isNewEntry, navigation]);

  // Photo session: tracks additions/removals and handles disk cleanup
  const {
    photos,
    isAddingPhotos,
    photoUris,
    handlePhotosPicked,
    removePhoto,
    commitRemovedPhotos,
    discardAllChanges: discardPhotoChanges,
  } = usePhotoSession(initialPhotos, unavailablePhotoCount);

  // Voice memo session: same pattern as photos
  const {
    voiceMemos,
    voiceMemoUris,
    handleVoiceMemoSaved,
    removeVoiceMemo,
    commitRemovedVoiceMemos,
    discardAllChanges: discardVoiceMemoChanges,
  } = useVoiceMemoSession(initialVoiceMemos);

  // Limit-check handlers — gate modal opening with max-count toasts
  const handlePhotoRequest = useCallback(() => {
    const remaining = MAX_PHOTOS_PER_ENTRY - photos.length - unavailablePhotoCount;
    if (remaining <= 0) {
      toast.warning(
        t('entry.maximumCountPhotosPerEntry', { count: MAX_PHOTOS_PER_ENTRY }),
      );
      return;
    }
    setIsAddPhotoVisible(true);
  }, [photos.length, unavailablePhotoCount, t]);

  // Images from the Android keyboard, paste or drop go through the regular photo
  // path, which enforces the photo limit and shows its toasts.
  const handleImageReceived = useCallback(
    (image: ReceivedImage) => {
      addReceivedImage(image, handlePhotosPicked)
        .then((result) => {
          if (result === 'invalid-image') toast.error(t('entry.receivedImageInvalid'));
        })
        .catch((error: unknown) => {
          console.error('Failed to add received image:', error);
          toast.error(t('mood.failedToAddPhotos'));
        });
    },
    [handlePhotosPicked, t],
  );

  const handleImageRejected = useCallback(
    (reason: ReceivedImageRejection) => {
      toast.error(
        t(
          reason === 'too-large'
            ? 'entry.receivedImageTooLarge'
            : 'entry.receivedImageInvalid',
        ),
      );
    },
    [t],
  );

  const handleVoiceMemoRequest = useCallback(() => {
    const remaining =
      MAX_VOICE_MEMOS_PER_ENTRY - voiceMemos.length - unavailableVoiceMemoCount;
    if (remaining <= 0) {
      toast.warning(
        t('entry.maximumCountVoiceMemosPerEntry', {
          count: MAX_VOICE_MEMOS_PER_ENTRY,
        }),
      );
      return;
    }
    TrueSheet.present(SHEET_NAMES.VOICE_MEMO);
  }, [voiceMemos.length, unavailableVoiceMemoCount, t]);

  // Original values for change detection (initializer runs at mount, so
  // `timestamp` here is the mount-time value)
  const [originalValues, setOriginalValues] = useState(() => ({
    timestamp,
    // A seeded or auto-filled prompt title is pristine — backing out without
    // typing anything must not raise the unsaved-changes confirm.
    title,
    content,
    mood,
    tagIds: initialTags,
    photoUris: initialPhotos.map((p) => p.uri),
    voiceMemoUris: initialVoiceMemos.map((m) => m.uri),
  }));

  // Derived states
  // Save is allowed when at least one substantive field has data.
  // Tags alone are NOT sufficient — they need at least one other field.
  const canSave =
    !!title.trim() ||
    !!content.trim() ||
    mood !== null ||
    photos.length > 0 ||
    voiceMemos.length > 0 ||
    unavailableAttachments.length > 0;
  const dateLabel = formatLocalizedDate(timestamp, t, { relative: true });
  const timeLabel = formatTimeLabel(timestamp, t);
  const formattedTime = formatLocalizedTime(new Date(timestamp), locale);
  // The picker parses HH:MM, so it can't take the localized `formattedTime`.
  const pickerTime = format(timestamp, 'HH:mm');
  const moodOption = mood ? MOOD_OPTIONS.find((o) => o.value === mood) : null;

  const hasUnsavedChanges =
    title !== originalValues.title ||
    content !== originalValues.content ||
    mood !== originalValues.mood ||
    timestamp !== originalValues.timestamp ||
    !areArraysEqual(selectedTagIds, originalValues.tagIds) ||
    !areArraysEqual(photoUris, originalValues.photoUris) ||
    !areArraysEqual(voiceMemoUris, originalValues.voiceMemoUris);

  const displayTags = useMemo(() => {
    return selectedTagIds
      .map((id) => tagMap.get(id))
      .filter((tag): tag is NonNullable<typeof tag> => tag !== undefined)
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [selectedTagIds, tagMap]);
  const isContentBottomMost =
    displayTags.length === 0 &&
    voiceMemos.length === 0 &&
    photos.length === 0 &&
    !isAddingPhotos;

  const availablePromptTitles = useMemo(
    () =>
      getJournalPromptTitlePool({
        mode: journalPromptsMode,
        focusAreas: journalFocusAreas,
        customPromptTitles,
        t,
      }),
    [journalPromptsMode, journalFocusAreas, customPromptTitles, t],
  );

  const handlePressCancel = useCallback(() => {
    if (hasUnsavedChanges) {
      Keyboard.dismiss();
      setShowUnsavedChangesConfirm(true);
    } else {
      onCancel();
    }
  }, [hasUnsavedChanges, onCancel]);

  // Header button frames, used to keep the centred date clear of Cancel and Save.
  const [cancelFrame, setCancelFrame] = useState({ x: 0, width: 0 });
  const [saveFrame, setSaveFrame] = useState({ x: 0, width: 0 });
  const handleCancelLayout = (event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    // Skip re-rendering the whole form when the frame is unchanged.
    setCancelFrame((prev) =>
      prev.x === x && prev.width === width ? prev : { x, width },
    );
  };
  const handleSaveLayout = (event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    setSaveFrame((prev) => (prev.x === x && prev.width === width ? prev : { x, width }));
  };
  // Only above the default text size, where the date shrinks to fit: at the default size
  // the full-width layout is kept exactly as it was.
  const shrinkBarTextToFit = useBarTextShrinkToFit();
  const headerSideInset = shrinkBarTextToFit
    ? getCenteredTitleInset(cancelFrame, saveFrame)
    : 0;

  /**
   * Handle Navigation & Back Actions.
   * Blocks screen removal to handle Unsaved Changes or Edit Mode cancellation.
   * This covers gestures, header back button, and hardware back button.
   * 1. Existing Entry: "Back" means "Cancel Edit" (switch to View Mode).
   * 2. New Entry: Intercept only when there are unsaved changes.
   */
  const disableRemovePrevention = usePreventRemove(
    !showUnsavedChangesConfirm && (!isNewEntry || hasUnsavedChanges),
    ({ repeat }) => {
      if (isSaving.current) {
        repeat();
        return;
      }
      handlePressCancel();
    },
  );

  const handleSave = async () => {
    if (!canSave) return;
    // A second tap before the write settles would generate a fresh UUID and
    // store the entry twice.
    if (isSaving.current) return;

    isSaving.current = true;
    const id = initialEntry?.note_id || randomUUID();

    // Kept attachments, including ones still downloading, keep their order.
    const allAssets = attachmentsToSave(
      initialEntry?.assets,
      [...photos, ...voiceMemos],
      unavailableAttachments,
    );

    try {
      const entryToSave = {
        note_id: id,
        text_title: title.trim() || null,
        text_content: content.trim() || null,
        mood: mood,
        assets: allAssets.length > 0 ? allAssets : null,
        tags: selectedTagIds.join(','),
        created_at: timestamp,
        updated_at: Date.now(),
      };
      // The create path also evaluates and enqueues achievements; edits and
      // other passive writes must keep using the plain upsert.
      let reachedMilestone = false;
      if (isNewEntry) {
        reachedMilestone = Boolean(await createEntryMutation.mutateAsync(entryToSave));
      } else {
        await upsertEntryMutation.mutateAsync(entryToSave);
      }

      // Delete files that were removed during this editing session.
      // Best-effort: runs only after a successful save to prevent data loss
      // if the upsert fails (DB would still reference the files).
      commitRemovedPhotos();
      commitRemovedVoiceMemos();

      if (isNewEntry) {
        track('entry_created', {
          has_photo: photos.length > 0,
          has_audio: voiceMemos.length > 0,
          has_mood: mood !== null,
          tag_count: selectedTagIds.length,
          char_bucket: toCharBucket(title.trim().length + content.trim().length),
          prompt_chosen: !!title.trim() && title.trim() === chosenPrompt.current?.trim(),
          worksheet_used:
            appliedWorksheet.current
              ?.split('\n')
              .some((line) => !!line.trim() && content.includes(line.trim())) ?? false,
        });
        // The milestone card already confirms the save; a toast would sit on
        // top of its confetti.
        if (!reachedMilestone) toast.success(t('mood.entrySavedSuccessfully'));
      }
      disableRemovePrevention();
      onSaveSuccess();
    } catch (error) {
      console.error('Failed to save entry:', error);
      isSaving.current = false;
      toast.error(t('mood.failedToSaveEntry'));
    }
  };

  const handleDiscardChanges = () => {
    // Clean up all newly-added files; leave originals untouched.
    discardPhotoChanges();
    discardVoiceMemoChanges();

    setShowUnsavedChangesConfirm(false);
    isSaving.current = true;
    // Delay closing to allow modal animation to finish or prevent race conditions
    setTimeout(() => {
      disableRemovePrevention();
      onCancel();
    }, MODAL_CLOSE_DELAY);
  };

  const handleRemoveTag = (tagId: string) => {
    setSelectedTagIds((prev) => prev.filter((id) => id !== tagId));
  };

  /**
   * Handle tag deletion in the database (via TagsModal).
   * Updates local 'originalValues' to reflect the tag is gone permanently,
   * avoiding false "Unsaved Changes" prompts.
   */
  const handleTagDeleted = (deletedTagId: string) => {
    setOriginalValues((prev) => ({
      ...prev,
      tagIds: prev.tagIds.filter((id) => id !== deletedTagId),
    }));
  };

  // Disable swipe on iOS whenever there are any unsaved changes
  useEffect(() => {
    navigation.setOptions({ gestureEnabled: !hasUnsavedChanges });
  }, [navigation, hasUnsavedChanges]);

  const handleOpenPromptLibrary = () => {
    Keyboard.dismiss();
    TrueSheet.present(SHEET_NAMES.PROMPT_LIBRARY);
  };

  const handleRandomPrompt = useCallback(() => {
    if (availablePromptTitles.length === 0) return;

    const pool = availablePromptTitles.filter((promptTitle) => promptTitle !== title);
    const candidatePool = pool.length > 0 ? pool : availablePromptTitles;
    const nextPrompt =
      candidatePool[Math.floor(Math.random() * candidatePool.length)] ?? candidatePool[0];

    if (nextPrompt) {
      // Focus the title input only on first prompt ("Add Prompt" state)
      const shouldFocus = !title;
      setTitle(nextPrompt);
      chosenPrompt.current = nextPrompt;
      if (shouldFocus) {
        setIsTitleFocused(true);
      }
    }
  }, [availablePromptTitles, title]);

  const handleOpenWorksheetModal = () => {
    Keyboard.dismiss();
    TrueSheet.present(SHEET_NAMES.WORKSHEET_TEMPLATE);
  };

  return (
    <>
      <View className="flex-1">
        {/* Header */}
        <View className="relative flex-row items-center justify-between px-4 py-3">
          {/* Cancel button */}
          {/* Above the default size each button is capped at 30% of the bar and its label
              shrinks, so long translations still leave room for the centred date. */}
          <View
            className={cn('z-10', shrinkBarTextToFit && 'max-w-[30%]')}
            onLayout={handleCancelLayout}>
            <Button
              onPress={handlePressCancel}
              variant="link"
              className="p-0 max-w-full"
              accessibilityShowsLargeContentViewer
              accessibilityLargeContentTitle={t('common.cancel')}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit={shrinkBarTextToFit}
                maxFontSizeMultiplier={BAR_MAX_FONT_SCALE}
                className="shrink text-lg text-foreground/70">
                {t('common.cancel')}
              </Text>
            </Button>
          </View>

          {/* Center Date/Time - absolutely positioned so it stays centred on the screen.
              Equal side insets as wide as the wider button keep it clear of both. */}
          <DateSelectDropdown
            className="flex-none absolute inset-y-0 items-center justify-center z-0"
            style={{ left: headerSideInset, right: headerSideInset }}
            pointerEvents="box-none"
            timestamp={timestamp}
            onDateChange={setTimestamp}
            dateLabel={dateLabel}
            timeLabel={timeLabel}
          />

          {/* Save button */}
          <View
            className={cn('z-10', shrinkBarTextToFit && 'max-w-[30%]')}
            onLayout={handleSaveLayout}>
            <Button
              onPress={handleSave}
              disabled={!canSave}
              variant="default"
              className="max-w-full"
              accessibilityShowsLargeContentViewer
              accessibilityLargeContentTitle={t('common.save')}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit={shrinkBarTextToFit}
                maxFontSizeMultiplier={BAR_MAX_FONT_SCALE}
                className="shrink">
                {t('common.save')}
              </Text>
            </Button>
          </View>
        </View>
        <HeaderLine />

        <KeyboardAwareScrollView
          className="flex-1"
          contentContainerClassName="flex-grow px-4 pt-3"
          keyboardShouldPersistTaps="handled"
          // bottomOffset so FloatingActionDock doesn't overlap with content behind
          bottomOffset={70}>
          {/* Time + Mood Row */}
          <View className="flex-row flex-wrap items-center gap-2 mb-2">
            {/* Mood label with clear badge. The badge sits beside the mood button, not
                inside it, so VoiceOver can reach it. */}
            {moodOption && (
              <View className="relative max-w-full mr-2">
                <Button
                  variant="ghost"
                  size="none"
                  onPress={() => TrueSheet.present(SHEET_NAMES.MOOD)}
                  className="max-w-full flex-row items-center px-3 py-0.5 gap-1.5 bg-primary/50 active:bg-primary/60 transition-colors rounded-lg border border-border">
                  <Text
                    className="text-2xl"
                    maxFontSizeMultiplier={MOOD_EMOJI_MAX_FONT_SCALE}>
                    {moodOption.emoji}
                  </Text>
                  <Text className="shrink text-sm tracking-wide font-body-medium text-foreground">
                    {t(moodOption.feelingKey)}
                  </Text>
                </Button>
                {/* Clear mood button */}
                <Button
                  variant="ghost"
                  size="none"
                  onPress={() => setMood(null)}
                  accessibilityLabel={`${t('common.remove')}, ${t(moodOption.feelingKey)}`}
                  hitSlop={6}
                  className="absolute -top-[3px] -right-[7px] z-10 rounded-full">
                  <Badge
                    variant="secondary"
                    className="h-4 w-4 bg-muted-foreground border border-border shadow-lg">
                    <Icon as={X} className="text-background size-3" strokeWidth={5} />
                  </Badge>
                </Button>
              </View>
            )}

            {/* Time picker button */}
            <Button
              variant="secondary"
              onPress={() => {
                Keyboard.dismiss();
                setIsTimePickerVisible(true);
              }}
              className="flex-row items-center px-3 min-h-9 h-auto py-1 gap-2">
              <Icon as={Clock} className="text-muted-foreground size-5" />
              <Text className="text-sm font-body-medium text-foreground">
                {formattedTime}
              </Text>
            </Button>
          </View>

          {/* Title Input — Text when unfocused to prevent Android focus-forwarding.
              Title and content inputs match the unfocused Text's padding so focusing
              doesn't shift the text. `border-0!`/`shadow-none!` are needed because
              cn() can't merge them with Textarea's border-theme/shadow-theme. */}
          {isTitleFocused ? (
            <Textarea
              ref={titleInputRef}
              autoFocus
              className="min-h-0 px-0 py-1.5 text-lg font-body-semibold text-foreground border-0! shadow-none!"
              placeholder={t('entry.titleOptional')}
              placeholderTextColor={mutedForegroundColor as string}
              value={title}
              onChangeText={setTitle}
              onBlur={() => setIsTitleFocused(false)}
            />
          ) : (
            <Pressable onPress={() => setIsTitleFocused(true)} accessibilityRole="button">
              <Text className="px-0 py-1.5 text-lg font-body-semibold text-foreground">
                {title || (
                  <Text
                    className="text-lg font-body-semibold"
                    style={{ color: mutedForegroundColor as string }}>
                    {t('entry.titleOptional')}
                  </Text>
                )}
              </Text>
            </Pressable>
          )}

          {/* Prompt Actions — shown when title is focused, or content is focused with no text */}
          {(isTitleFocused || (isContentFocused && content.length === 0)) && (
            <View className="flex-row items-center gap-2 mt-0 mb-4">
              {availablePromptTitles.length > 0 && (
                <Button
                  variant="secondary"
                  onPress={handleRandomPrompt}
                  className="h-10 rounded-full px-4 flex-row items-center gap-1.5">
                  <Icon
                    as={hasPromptTitle ? Shuffle : Plus}
                    className="text-secondary-foreground size-4"
                  />
                  <Text className="text-secondary-foreground text-sm font-body-bold">
                    {hasPromptTitle ? t('entry.newPrompt') : t('entry.addPrompt')}
                  </Text>
                </Button>
              )}

              <Button
                variant="secondary"
                size="icon"
                onPress={handleOpenWorksheetModal}
                accessibilityLabel={t('journaling.journalingWorksheet')}
                className="h-10 w-10 rounded-full">
                <Icon as={FilePenLine} className="text-secondary-foreground size-4" />
              </Button>

              {hasPromptTitle && availablePromptTitles.length > 0 && (
                <Button
                  variant="link"
                  size="none"
                  onPress={handleOpenPromptLibrary}
                  className="ml-auto">
                  <Text className="text-base font-body text-foreground">
                    {t('entry.showAll')}
                  </Text>
                </Button>
              )}
            </View>
          )}

          {/* Content Input — Text when unfocused to prevent Android focus-forwarding.
              The image receiver stays mounted across focus changes so an image still
              being copied when the input blurs is not lost. */}
          <ImageReceivingInput
            onImageReceived={handleImageReceived}
            onImageRejected={handleImageRejected}>
            {isContentFocused ? (
              <Textarea
                ref={contentInputRef}
                autoFocus
                className="min-h-0 px-0 py-1.5 text-base text-foreground leading-6 border-0! shadow-none!"
                textAlignVertical="top"
                placeholder={t('gratitude.whatAreYouGratefulFor')}
                placeholderTextColor={mutedForegroundColor as string}
                value={content}
                onChangeText={setContent}
                onBlur={() => setIsContentFocused(false)}
                scrollEnabled={false}
              />
            ) : (
              <Pressable
                onPress={() => setIsContentFocused(true)}
                accessibilityRole="button">
                <Text className="px-0 py-1.5 text-base text-foreground leading-6">
                  {content || (
                    <Text
                      className="text-base leading-6"
                      style={{ color: mutedForegroundColor as string }}>
                      {t('gratitude.whatAreYouGratefulFor')}
                    </Text>
                  )}
                </Text>
              </Pressable>
            )}
          </ImageReceivingInput>

          {/* When content is the final entry section, the blank page area should also behave like the content field so users can tap anywhere to start writing. */}
          {isContentBottomMost && (
            <Pressable
              className="flex-1 min-h-80"
              onPress={() => {
                setIsContentFocused(true);
                contentInputRef.current?.focus();
              }}
              accessible={false}
              importantForAccessibility="no"
            />
          )}

          {/* Tags */}
          {displayTags.length > 0 && (
            <View className="py-3">
              <View className="flex-row flex-wrap gap-3">
                {displayTags.map((tag) => (
                  <View
                    key={tag.tag_id}
                    className="relative flex-row items-center px-3 py-1.5 bg-muted rounded-lg border border-border">
                    <Text className="text-sm mr-1 font-body-semibold text-foreground">
                      #{tag.title}
                    </Text>
                    <Button
                      variant="ghost"
                      size="none"
                      onPress={() => handleRemoveTag(tag.tag_id)}
                      accessibilityLabel={`${t('common.remove')}, #${tag.title}`}
                      hitSlop={6}
                      className="absolute -top-1 -right-1 z-10 rounded-full">
                      <Badge
                        variant="secondary"
                        className="h-4 w-4 bg-muted-foreground border border-border shadow-lg">
                        <Icon as={X} className="text-background size-3" strokeWidth={5} />
                      </Badge>
                    </Button>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Voice memo players */}
          {voiceMemos.length > 0 && (
            <View className="py-3 gap-3">
              {voiceMemos.map((memo) => (
                <AudioPlayer
                  key={memo.uri}
                  uri={memo.uri}
                  onRemove={() => removeVoiceMemo(memo.uri)}
                />
              ))}
            </View>
          )}

          {/* Photos */}
          {(photos.length > 0 || isAddingPhotos) && (
            <View className="py-3 gap-4">
              {photos.map((photo, index) => (
                <PolaroidPhoto
                  key={photo.uri}
                  photo={photo}
                  onRemove={() => removePhoto(photo.uri)}
                  onPress={() => onPhotoPress(photos, index)}
                />
              ))}
              {isAddingPhotos && (
                <View className="items-center py-4">
                  <ActivityIndicator size="large" color={foregroundColor as string} />
                </View>
              )}
            </View>
          )}

          <PendingAttachmentsNote count={unavailableAttachments.length} />

          {/* Bottom spacer to prevent content from being hidden behind FloatingActionDock */}
          {!isKeyboardVisible && <View className="h-28" />}
          {isKeyboardVisible && <View className="h-16" />}
        </KeyboardAwareScrollView>

        <Animated.View
          style={floatingDockStyle}
          className="absolute bottom-0 left-0 right-0">
          <FloatingActionDock
            isKeyboardVisible={isKeyboardVisible}
            onRequestMoodModal={() => TrueSheet.present(SHEET_NAMES.MOOD)}
            onRequestTagsModal={() => TrueSheet.present(SHEET_NAMES.TAGS)}
            onRequestVoiceMemoModal={handleVoiceMemoRequest}
            onRequestAddPhotoModal={handlePhotoRequest}
          />
        </Animated.View>
      </View>

      {/* Modals — rendered at root level so BottomSheet backdrop covers full screen */}
      <MoodModal value={mood} onChange={setMood} />

      <PromptLibraryModal
        onPromptSelect={(promptTitle) => {
          setTitle(promptTitle);
          chosenPrompt.current = promptTitle;
        }}
      />

      <WorksheetTemplateModal
        onApplyTemplate={() => {
          appliedWorksheet.current = resolvedWorksheetTemplate;
          setContent((prev) => {
            if (!prev.trim()) return resolvedWorksheetTemplate;
            return `${prev}\n${resolvedWorksheetTemplate}`;
          });
        }}
      />

      <TagsModal
        selectedTagIds={selectedTagIds}
        onTagsChange={setSelectedTagIds}
        onTagDeleted={handleTagDeleted}
      />

      <VoiceMemoModal onVoiceMemoSaved={handleVoiceMemoSaved} />

      <AddPhotoModal
        visible={isAddPhotoVisible}
        onClose={() => setIsAddPhotoVisible(false)}
        currentPhotoCount={photos.length + unavailablePhotoCount}
        onPhotosPicked={handlePhotosPicked}
      />

      <TimePickerModal
        visible={isTimePickerVisible}
        onClose={() => setIsTimePickerVisible(false)}
        value={pickerTime}
        onValueChange={(time) => {
          // Zeroing the seconds below would count as an unsaved change.
          if (time === pickerTime) return;
          const [hours, minutes] = time.split(':').map(Number);
          const newDate = new Date(timestamp);
          newDate.setHours(hours, minutes, 0, 0);
          setTimestamp(newDate.getTime());
        }}
      />

      <AlertDialog
        open={showUnsavedChangesConfirm}
        onOpenChange={setShowUnsavedChangesConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('entry.leaveWithoutSaving')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('entry.discardChanges.message')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onPress={() => setShowUnsavedChangesConfirm(false)}>
              <Text>{t('entry.keepEditing')}</Text>
            </AlertDialogCancel>
            <AlertDialogDestructiveAction onPress={handleDiscardChanges}>
              <Text>{t('common.discard')}</Text>
            </AlertDialogDestructiveAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
