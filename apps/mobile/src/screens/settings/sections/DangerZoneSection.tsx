import { useState, useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react-native';
import { DELETE_CONFIRM_DELAY_SECONDS } from '~/constants';
import { QUERY_KEYS } from '~/hooks/useGratitude';
import { resetThisDeviceOnly, useCloudSyncSnapshot } from '~/lib/cloudSync/ui';
import { useTranslation } from '~/lib/i18n';
import { useSettingsStore } from '~/lib/settings';
import { clearFollowUps } from '~/lib/purchases/donation-follow-ups';
import { useDonorNoteDraft } from '~/screens/support/donorNoteDraft';
import { Text } from '~/components/ui/text';
import { toast } from '~/components/ui/toast';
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
import { SettingsSection } from '../SettingsSection';
import { SettingsRow } from '~/components/SettingsRow';

export function DangerZoneSection() {
  const router = useRouter();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const resetSettingsToDefaults = useSettingsStore((state) => state.resetToDefaults);
  const { snapshot } = useCloudSyncSnapshot();
  const hasConfiguredCloudVault = snapshot.configured;

  const [showDeleteConfirmDialog, setShowDeleteConfirmDialog] = useState(false);

  const handleDeleteAllData = useCallback(async () => {
    setShowDeleteConfirmDialog(false);
    try {
      // Wipe the DB first — if this throws, the files are still intact
      // and the catch block will surface the error to the user.
      const mediaCleanupErrors = await resetThisDeviceOnly();
      // Reset persisted app settings alongside the DB wipe so Delete All Data
      // restores the app to its default state.
      resetSettingsToDefaults();
      // Unsent donor notes are private too, and so is a note still being written.
      await clearFollowUps().catch(() => undefined);
      useDonorNoteDraft.getState().clear();
      // Invalidate and await refetch of all cached queries so the mounted
      // home screen receives empty data from the cleared DB before we navigate
      // back. Using invalidateQueries (not removeQueries) ensures active
      // observers trigger a real refetch; removeQueries only evicts the cache
      // without scheduling a new fetch for already-mounted components.
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.entries] }),
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.tags] }),
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.prompts] }),
      ]);
      if (mediaCleanupErrors.length > 0) {
        toast.warning(t('dangerZone.allDataDeletedButSomeMediaFilesCouldNotBe'), {
          description: mediaCleanupErrors.join('\n'),
          duration: 8000,
        });
      } else {
        toast.success(
          t(
            hasConfiguredCloudVault
              ? 'cloud.thisDeviceWasReset'
              : 'dangerZone.allDataDeleted',
          ),
        );
      }
      // A device-only reset returns to onboarding, making the restore entry
      // point immediately available. Back to Home first, whose gate redirects
      // into the flow: replacing only Settings would leave the old Home mounted
      // underneath, and it would run the Home tips unseen once onboarding ends.
      router.dismissTo('/');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t('dangerZone.deleteFailed');
      toast.error(message);
    }
  }, [t, router, queryClient, resetSettingsToDefaults, hasConfiguredCloudVault]);

  return (
    <>
      <SettingsSection title={t('dangerZone.dangerZone')}>
        <SettingsRow
          label={t(
            hasConfiguredCloudVault
              ? 'cloud.resetThisDeviceOnly'
              : 'dangerZone.deleteAllData',
          )}
          description={t(
            hasConfiguredCloudVault
              ? 'cloud.disconnectThenDeleteLocalJournalDataOnly'
              : 'dangerZone.permanentlyDeleteAllYourAppData',
          )}
          icon={Trash2}
          onPress={() => setShowDeleteConfirmDialog(true)}
          showChevron
          isLast
        />
      </SettingsSection>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={showDeleteConfirmDialog}
        onOpenChange={setShowDeleteConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t(
                hasConfiguredCloudVault
                  ? 'cloud.resetThisDeviceOnly2'
                  : 'dangerZone.deleteAllData2',
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                hasConfiguredCloudVault
                  ? 'cloud.thisDeviceDisconnectsFirstThenDeletesItsLocalJournalThe'
                  : 'dangerZone.thisActionCannotBeUndoneAllYourAppDataWill',
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>{t('common.cancel')}</Text>
            </AlertDialogCancel>
            <AlertDialogDestructiveAction
              onPress={handleDeleteAllData}
              delaySeconds={DELETE_CONFIRM_DELAY_SECONDS}>
              <Text>
                {t(
                  hasConfiguredCloudVault
                    ? 'cloud.resetThisDeviceOnly'
                    : 'dangerZone.deleteAllData',
                )}
              </Text>
            </AlertDialogDestructiveAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
