import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, FlatList, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight } from 'lucide-react-native';
import type { Asset, Entry } from '~/types';
import type { OtherVersionGroup } from '~/db/queries';
import { useTranslation } from '~/lib/i18n';
import {
  VersionsChangedError,
  keepBothVersions,
  keepEntryVersion,
  parseVersionCopyId,
} from '~/lib/cloudSync/ui/versions';
import { markOtherVersionsSeen } from '~/lib/cloudSync/ui/conflicts';
import { QUERY_KEYS, useOtherVersionGroups, useTagMapping } from '~/hooks/useGratitude';
import { Button } from '~/components/ui/button';
import { Text } from '~/components/ui/text';
import { Icon } from '~/components/ui/icon';
import { toast } from '~/components/ui/toast';
import { SafeAreaView } from '~/components/ui/safe-area-view';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogAction,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '~/components/ui/alert-dialog';
import { ImageViewerModal } from '~/components/ImageViewerModal';
import { ThemeBackdrop } from '~/components/backdrops/ThemeBackdrop';
import { reportVersionsChanged } from '~/screens/cloudBackup/versionsChanged';
import { track } from '~/lib/analytics';
import { OtherVersionGroupCard } from './OtherVersionGroupCard';
import { groupMembers, keepMessage } from './keepVersion';

/**
 * Entries that were edited on two devices at once, with both versions kept.
 * `focus` (an entry ID) puts that entry's group first.
 */
export default function OtherVersionsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ focus?: string | string[] }>();
  // A repeated query parameter arrives as a list; use the first.
  const focus = Array.isArray(params.focus) ? params.focus[0] : params.focus;
  const { t, isRTL } = useTranslation();
  const tagMap = useTagMapping();
  const { data, isLoading, isError, refetch } = useOtherVersionGroups();
  const groups = focusFirst(data ?? [], focus);
  const focusedKey =
    focus && groups[0] && hasMember(groups[0], focus) ? groupKey(groups[0]) : null;
  // Once a choice was listed here, an empty list means every choice is made.
  const [hadGroups, setHadGroups] = useState(false);
  if (groups.length > 0 && !hadGroups) setHadGroups(true);
  const allDone = !isLoading && !isError && groups.length === 0 && hadGroups;
  const queryClient = useQueryClient();
  // The version to keep, and the rest of its group: what the user compared.
  const [pendingKeep, setPendingKeep] = useState<{
    keepId: string;
    kept: Entry;
    others: Entry[];
  } | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  // Set synchronously, so a second tap before the re-render writes nothing.
  const busyRef = useRef(false);

  const [viewerPhotos, setViewerPhotos] = useState<Asset[]>([]);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [isViewerVisible, setIsViewerVisible] = useState(false);

  // Once the versions are in front of the user, the Home notice about these
  // entry conflicts is no longer news, on any device once it syncs. Not while
  // loading or after a failed load: nothing was shown then.
  const shown = data !== undefined && !isError;
  const markedRef = useRef(false);
  useEffect(() => {
    if (!shown || markedRef.current) return;
    markedRef.current = true;
    markOtherVersionsSeen().catch((error: unknown) =>
      console.warn('Could not mark the other versions as seen', error),
    );
  }, [shown]);

  // Screen readers stay where the confirmation was, so say it once each time
  // the list empties. Queued, so focus moving after the dialog does not cut it off.
  // Re-armed only by a new choice, not by a failed refetch in between.
  const announcedRef = useRef(false);
  const hasGroups = groups.length > 0;
  useEffect(() => {
    if (hasGroups) announcedRef.current = false;
    if (!allDone || announcedRef.current) return;
    announcedRef.current = true;
    AccessibilityInfo.announceForAccessibilityWithOptions(t('cloud.conflicts.allDone'), {
      queue: true,
    });
  }, [allDone, hasGroups, t]);

  const handlePhotoPress = (photos: Asset[], index: number) => {
    setViewerPhotos(photos);
    setViewerIndex(index);
    setIsViewerVisible(true);
  };

  const handleEntryPress = (entry: Entry) => {
    // A version is shown as a copy of its entry: open the entry itself.
    const noteId = parseVersionCopyId(entry.note_id)?.entryId ?? entry.note_id;
    router.push({ pathname: '/gratitudeEntry/[noteId]', params: { noteId } });
  };

  const handleKeepPress = (group: OtherVersionGroup, entry: Entry) => {
    setPendingKeep({
      keepId: entry.note_id,
      kept: entry,
      others: groupMembers(group).filter((member) => member.note_id !== entry.note_id),
    });
  };

  // Runs "Keep this one" or "Keep both": one new synced write. `write` gets
  // what the user compared: if sync changed the versions meanwhile, nothing
  // is written and the refreshed list shows the new ones.
  const runChoice = async (
    write: () => Promise<void>,
    choice: 'keep_one' | 'keep_both',
  ) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setIsBusy(true);
    let outcome: 'done' | 'changed' | 'failed' = 'done';
    try {
      try {
        await write();
        track('cloud_sync_conflict_resolved', { kind: 'entry', choice });
      } catch (error) {
        if (error instanceof VersionsChangedError) outcome = 'changed';
        else {
          console.error('Failed to keep a version', error);
          outcome = 'failed';
        }
      }
      await queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.entries] });
      await refetch();
    } finally {
      // Even if the reload fails, the screen stays usable.
      busyRef.current = false;
      setIsBusy(false);
      setPendingKeep(null);
    }
    if (outcome === 'changed') reportVersionsChanged(t);
    if (outcome === 'failed') toast.error(t('mood.failedToSaveEntry'));
  };

  const handleKeepConfirm = () => {
    if (!pendingKeep) return;
    const { keepId, kept, others } = pendingKeep;
    return runChoice(() => keepEntryVersion(keepId, [kept, ...others]), 'keep_one');
  };

  // Nothing is lost, so no confirmation: the version becomes a new entry.
  const handleKeepBoth = (group: OtherVersionGroup, entry: Entry) =>
    runChoice(async () => {
      await keepBothVersions(entry.note_id, groupMembers(group));
      const message = t('cloud.conflicts.keptBoth');
      toast.success(message);
      AccessibilityInfo.announceForAccessibilityWithOptions(message, { queue: true });
    }, 'keep_both');

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'left', 'right']}>
      <ThemeBackdrop still />
      <View className="flex-row items-center gap-2 px-4 py-3 border-b border-border">
        <Button
          onPress={() => router.back()}
          variant="ghost"
          className="p-1"
          accessibilityLabel={t('common.back')}>
          <Icon as={isRTL ? ArrowRight : ArrowLeft} className="text-foreground" />
        </Button>
        <Text
          variant="h2"
          numberOfLines={2}
          adjustsFontSizeToFit
          className="flex-1 text-foreground font-heading">
          {t('cloud.conflicts.otherVersionsTitle')}
        </Text>
      </View>

      {isLoading ? null : isError ? (
        <View className="flex-1 items-center justify-center gap-4 px-4">
          <Text className="text-muted-foreground text-center">
            {t('cloud.conflicts.otherVersionsLoadFailed')}
          </Text>
          <Button variant="outline" onPress={() => void refetch()}>
            <Text>{t('common.retry')}</Text>
          </Button>
        </View>
      ) : groups.length === 0 ? (
        <View className="flex-1 items-center justify-center px-4">
          <Text className="text-muted-foreground text-center">
            {allDone
              ? t('cloud.conflicts.allDone')
              : t('cloud.conflicts.noOtherVersions')}
          </Text>
        </View>
      ) : (
        <FlatList
          data={groups}
          keyExtractor={groupKey}
          ListHeaderComponent={
            <Text className="text-sm text-muted-foreground px-3 py-3">
              {t('cloud.conflicts.otherVersionsDescription')}
            </Text>
          }
          renderItem={({ item }) => (
            <OtherVersionGroupCard
              group={item}
              tagMap={tagMap}
              onEntryPress={handleEntryPress}
              onPhotoPress={handlePhotoPress}
              onKeep={(entry) => handleKeepPress(item, entry)}
              onKeepBoth={(entry) => void handleKeepBoth(item, entry)}
              disabled={isBusy}
              highlighted={groupKey(item) === focusedKey}
            />
          )}
          contentContainerClassName="pb-safe-or-4"
        />
      )}

      <AlertDialog
        open={pendingKeep !== null}
        // The confirm button closes the dialog before its onPress runs, so the
        // keep works from the closure and `busyRef` guards repeat taps.
        onOpenChange={(open) => {
          if (!open && !isBusy) setPendingKeep(null);
        }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('cloud.conflicts.keepThisOneTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingKeep ? keepMessage(t, pendingKeep.kept, pendingKeep.others) : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {/* Both grow with their labels and stay the same height. The dialog
                buttons pass their className to the label too (undone by min-h-0,
                py-0, border-0), and the action takes the outline's border width,
                transparent. Longer than "Delete" was: wraps rather than clips. */}
            <AlertDialogCancel
              className="h-auto min-h-10 py-1.5"
              disabled={isBusy}
              onPress={() => setPendingKeep(null)}>
              <Text className="min-h-0 shrink py-0 text-center">
                {t('common.cancel')}
              </Text>
            </AlertDialogCancel>
            <AlertDialogAction
              className="h-auto min-h-10 border-[length:var(--theme-border-width)] py-1.5"
              disabled={isBusy}
              onPress={() => void handleKeepConfirm()}>
              <Text className="min-h-0 shrink border-0 py-0 text-center">
                {t('cloud.conflicts.keepConfirm')}
              </Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ImageViewerModal
        visible={isViewerVisible}
        initialIndex={viewerIndex}
        photos={viewerPhotos}
        onClose={() => setIsViewerVisible(false)}
      />
    </SafeAreaView>
  );
}

const groupKey = (group: OtherVersionGroup) => groupMembers(group)[0].note_id;

const hasMember = (group: OtherVersionGroup, entryId: string) =>
  groupMembers(group).some((member) => member.note_id === entryId);

/**
 * Puts the group with `entryId` first, so the screen opens at the entry the
 * user came from; the rest keep their order.
 */
function focusFirst(groups: OtherVersionGroup[], entryId: string | undefined) {
  const index = entryId ? groups.findIndex((group) => hasMember(group, entryId)) : -1;
  if (index <= 0) return groups;
  return [groups[index], ...groups.slice(0, index), ...groups.slice(index + 1)];
}
