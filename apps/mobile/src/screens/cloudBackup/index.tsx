import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Linking,
  ScrollView,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { TrueSheet } from '@lodev09/react-native-true-sheet';
import { useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cloud,
  CloudOff,
  History,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Trash2,
  Unplug,
  Wifi,
  X,
} from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';
import { useTranslation } from '~/lib/i18n';
import { formatLocalizedDate } from '~/lib/i18n/dateFormatting';
import { useSettingsStore } from '~/lib/settings';
import { track } from '~/lib/analytics';
import type { CloudSyncNoticeReason } from '~/lib/analytics/events';
import { CloudAuthError } from '~/lib/cloudSync/auth';
import {
  cancelPreparedGoogleDriveConnection,
  answerMassDeletion,
  completeGoogleDriveConnection,
  continueAsNewDevice,
  deleteJournalEverywhere,
  disconnectGoogleDrive,
  prepareGoogleDriveConnection,
  reconnectGoogleDrive,
  replaceUnreadableBackups,
  resetThisDeviceOnly,
  retrySyncAttentionReason,
  revokeCloudVault,
  setCloudSyncPaused,
  syncNow,
  useCloudSyncProgress,
  useCloudSyncSnapshot,
  CloudSyncActionError,
  type PreparedGoogleConnection,
} from '~/lib/cloudSync/ui';
import { SnapshotProviderError } from '~/lib/cloudSync/snapshot/sync';
import { SyncCancelledError } from '~/lib/cloudSync/snapshot/sync/errors';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { SpinningRefreshIcon } from '~/components/ui/spinning-refresh-icon';
import { SettingsRow } from '~/components/SettingsRow';
import { Switch } from '~/components/ui/switch';
import { Text } from '~/components/ui/text';
import { toast } from '~/components/ui/toast';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogDestructiveAction,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '~/components/ui/alert-dialog';
import { DELETE_CONFIRM_DELAY_SECONDS } from '~/constants';
import { DEFAULT_THEME_SHEET_RADIUS } from '~/lib/theme/themes';
import { SetupProgress } from './setup-progress';
import { SyncStatusLine } from './sync-status';
import { ConflictsCard } from './ConflictsCard';
import { markFeatureUsed } from '~/lib/newFeatures';
import { OtherVersionsRow } from './OtherVersionsRow';
import {
  attentionReasonMessage,
  backupLastUpdatedLabel,
  cloudSyncFailureMessage,
  pendingWorkSummary,
  recoveryActionLabel,
  restoreStatusNote,
  statusLabel,
  syncNowUnavailableReason,
} from './copy';

type SetupStage = 'overview' | 'disclosure' | 'authorizing' | 'choose' | 'working';
type DataAction = 'delete-backup' | 'delete-journal' | 'reset-device';
type DestructiveAction =
  | 'disconnect'
  | 'finish-journal-deletion'
  | 'replace-backup'
  | 'apply-mass-deletion'
  | DataAction;
type ConnectionAction = 'disconnect' | 'pause' | 'resume';

const isAuthorizationCancelled = (error: unknown) =>
  error instanceof CloudAuthError && error.code === 'cancelled';

export default function CloudBackupScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{ origin?: string }>();
  const origin = params.origin === 'onboarding' ? 'onboarding' : 'settings';
  const { t, isRTL } = useTranslation();
  const { snapshot, refresh } = useCloudSyncSnapshot();
  useEffect(() => markFeatureUsed('cloudBackup'), []);
  const syncProgress = useCloudSyncProgress();
  const wifiOnly = useSettingsStore((state) => state.cloudSyncWifiOnlyMedia);
  const setWifiOnly = useSettingsStore((state) => state.setCloudSyncWifiOnlyMedia);
  const resetSettings = useSettingsStore((state) => state.resetToDefaults);
  const manageDataSheetRef = useRef<TrueSheet>(null);
  const [sheetBackgroundColor, themeRadiusStr, mutedForegroundColor] = useCSSVariable([
    '--color-background',
    '--theme-radius',
    '--color-muted-foreground',
  ]);
  const sheetRadius = String(themeRadiusStr) === '0' ? 0 : DEFAULT_THEME_SHEET_RADIUS;
  const [stage, setStage] = useState<SetupStage>(
    origin === 'onboarding' ? 'disclosure' : 'overview',
  );
  const [prepared, setPrepared] = useState<PreparedGoogleConnection | null>(null);
  const mountedRef = useRef(true);
  const actionRunningRef = useRef(false);
  const [actionRunning, setActionRunning] = useState(false);
  // Disconnect and Pause may interrupt a running Sync now, so they have their
  // own guard. They wait until the running pass has stopped.
  const connectionActionRef = useRef(false);
  const [connectionAction, setConnectionAction] = useState<ConnectionAction | null>(null);
  const [destructiveAction, setDestructiveAction] = useState<DestructiveAction | null>(
    null,
  );
  const [deletingJournalEverywhere, setDeletingJournalEverywhere] = useState(false);
  // Analytics: each notice counts once per visit, not on every refresh.
  const trackedNoticesRef = useRef(new Set<CloudSyncNoticeReason>());
  // The notice that opened the confirmation: a sync pass may change the
  // snapshot while the dialog waits.
  const dialogNoticeRef = useRef<CloudSyncNoticeReason | null>(null);
  const providerName = t('cloud.googleDrive');
  const disconnectLabel = t('cloud.disconnectProvider', {
    provider: providerName,
  });
  const pendingWork = pendingWorkSummary(snapshot, t);
  const syncNowReason = syncNowUnavailableReason(snapshot.status, t);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace(origin === 'onboarding' ? '/onboarding/welcome' : '/');
  }, [origin, router]);

  useEffect(() => {
    if (snapshot.status === 'syncing' || snapshot.status === 'restoring') {
      AccessibilityInfo.announceForAccessibility(statusLabel(snapshot.status, t));
    }
  }, [snapshot.status, t]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      void cancelPreparedGoogleDriveConnection();
    };
  }, []);

  const handleAuthorize = useCallback(async () => {
    setStage('authorizing');
    try {
      const connection = await prepareGoogleDriveConnection();
      if (!mountedRef.current) {
        await cancelPreparedGoogleDriveConnection();
        return;
      }
      if (origin === 'onboarding' && connection.availableVaults.length === 0) {
        await cancelPreparedGoogleDriveConnection();
        toast.warning(
          connection.updateRequiredVaults.length > 0
            ? t('cloud.updateToUseThisBackup')
            : connection.unreadableBackupCount > 0
              ? t('cloud.backupFoundButCouldNotBeRead')
              : t('cloud.noTackbokBackupFoundInThisGoogleAccount'),
        );
        handleBack();
        return;
      }
      setPrepared(connection);
      setStage('choose');
    } catch (error) {
      if (!mountedRef.current) {
        await cancelPreparedGoogleDriveConnection();
        return;
      }
      // Backing out of the account picker is a choice, not a failure.
      const cancelled = isAuthorizationCancelled(error);
      const permissionMissing =
        (error instanceof CloudAuthError && error.code === 'permission-required') ||
        (error instanceof SnapshotProviderError &&
          error.code === 'authorization-required');
      if (!cancelled) {
        toast.error(
          permissionMissing
            ? t('cloud.googleDriveAccessIsRequiredTryAgainAndSelectThe')
            : t('cloud.googleDriveConnectionWasNotCompleted'),
        );
      }
      if (origin === 'onboarding') handleBack();
      else setStage('disclosure');
    }
  }, [handleBack, origin, t]);

  const handleComplete = useCallback(
    async (connection: PreparedGoogleConnection, vaultId?: string, createNew = false) => {
      setStage('working');
      try {
        // Returns once the connection is committed (and onboarding completed);
        // the restore itself continues in the background with its progress on Home.
        await completeGoogleDriveConnection({
          origin,
          connection,
          vaultId,
          createNew,
        });
        await refresh();
        // Setup can finish after the user has left. Keep the connection, but
        // do not let this screen's stale callback change their navigation/UI.
        if (!mountedRef.current) return;
        toast.success(t('cloud.cloudBackupConnected'));
        if (origin === 'onboarding') {
          // Onboarding is already complete (set with the commit), but the
          // analytics choice and the reminder still matter. Leave this screen
          // and Welcome behind so Back can't return to either.
          router.dismissTo('/onboarding/welcome');
          router.replace('/onboarding/privacy');
        } else {
          // Local state is enough to leave setup. Replacing the route here
          // could replace Home if the user backed out while setup was running.
          setPrepared(null);
          setStage('overview');
        }
      } catch {
        if (!mountedRef.current) return;
        setStage('choose');
        toast.error(t('cloud.cloudBackupCouldNotBeUpdated'));
      }
    },
    [origin, refresh, router, t],
  );

  const runAction = useCallback(
    // `success` may depend on what the action did.
    async (action: () => Promise<unknown>, success: string | (() => string)) => {
      if (actionRunningRef.current || connectionActionRef.current) return;
      actionRunningRef.current = true;
      setActionRunning(true);
      try {
        const result = await action();
        if (result === false) throw new Error('action did not complete');
        await refresh();
        toast.success(typeof success === 'function' ? success() : success);
      } catch (error) {
        // Pause or Disconnect stopped this pass and reports its own outcome.
        if (error instanceof SyncCancelledError) return;
        // Reconnect's account picker was dismissed: nothing changed.
        if (isAuthorizationCancelled(error)) return;
        toast.error(
          error instanceof CloudSyncActionError
            ? cloudSyncFailureMessage(error.category, t)
            : t('cloud.cloudBackupCouldNotBeUpdated'),
        );
      } finally {
        actionRunningRef.current = false;
        if (mountedRef.current) setActionRunning(false);
      }
    },
    [refresh, t],
  );

  const runConnectionAction = useCallback(
    async (
      kind: ConnectionAction,
      action: () => Promise<unknown>,
      success: string,
      failure?: string,
    ) => {
      if (connectionActionRef.current) return;
      connectionActionRef.current = true;
      setConnectionAction(kind);
      if (kind === 'disconnect') {
        AccessibilityInfo.announceForAccessibility(t('cloud.disconnecting'));
      } else if (kind === 'pause') {
        AccessibilityInfo.announceForAccessibility(t('cloud.pausing'));
      }
      try {
        await action();
        await refresh();
        // Toasts are app-wide: report the result even after the screen
        // closes, as every action on this screen does.
        toast.success(success);
      } catch (error) {
        toast.error(
          failure ??
            (error instanceof CloudSyncActionError
              ? cloudSyncFailureMessage(error.category, t)
              : t('cloud.cloudBackupCouldNotBeUpdated')),
        );
      } finally {
        connectionActionRef.current = false;
        if (mountedRef.current) setConnectionAction(null);
      }
    },
    [refresh, t],
  );

  const clearLocalPresentation = useCallback(async () => {
    resetSettings();
    queryClient.clear();
    router.replace('/onboarding/welcome');
  }, [queryClient, resetSettings, router]);

  const completeJournalDeletion = useCallback(async () => {
    setDeletingJournalEverywhere(true);
    AccessibilityInfo.announceForAccessibility(t('cloud.deletingJournalEverywhere'));
    try {
      await deleteJournalEverywhere();
      await clearLocalPresentation();
    } catch {
      setDeletingJournalEverywhere(false);
      toast.error(t('cloud.cloudBackupCouldNotBeUpdated'));
    }
  }, [clearLocalPresentation, t]);

  const handleRecoveryAction = useCallback(async () => {
    const reason = snapshot.attentionReason;
    const action = snapshot.recoveryAction;
    if (!reason || !action) return;
    // These two only open a confirmation; they count once confirmed.
    if (action !== 'replace-backup' && action !== 'review-erase-device') {
      track('cloud_sync_attention_action', { reason, action });
    }
    if (
      action === 'choose-connected-account' ||
      action === 'finish-connection' ||
      action === 'reconnect-correct-backup'
    ) {
      await runAction(async () => {
        await disconnectGoogleDrive();
        setPrepared(null);
        setStage('disclosure');
      }, t('cloud.chooseAGoogleAccountToReconnect'));
      return;
    }
    if (action === 'reconnect-google-drive') {
      await runAction(reconnectGoogleDrive, t('cloud.googleDriveReconnected'));
      return;
    }
    if (action === 'update-tackbok') {
      await Linking.openURL('https://tackbok.org');
      return;
    }
    if (action === 'free-device-storage') {
      await Linking.openSettings();
      return;
    }
    if (action === 'manage-drive-storage') {
      await Linking.openURL('https://drive.google.com/drive/quota');
      return;
    }
    if (action === 'acknowledge-disconnect') {
      await runAction(
        disconnectGoogleDrive,
        t('cloud.googleDriveDisconnectedOnThisDevice'),
      );
      return;
    }
    if (action === 'review-erase-device') {
      dialogNoticeRef.current = reason;
      setDestructiveAction('finish-journal-deletion');
      return;
    }
    if (action === 'replace-backup') {
      dialogNoticeRef.current = reason;
      setDestructiveAction('replace-backup');
      return;
    }
    if (action === 'keep-entries') {
      await runAction(() => answerMassDeletion('keep'), t('cloud.massDeletion.kept'));
      return;
    }
    if (action === 'continue-as-new-device') {
      await runAction(continueAsNewDevice, t('cloud.continuedAsNewDevice'));
      return;
    }
    if (action === 'resume-deletion') {
      if (snapshot.revocationKind === 'journal-deleted') {
        await completeJournalDeletion();
      } else {
        await runAction(
          () => revokeCloudVault('backup-deleted'),
          t('cloud.cloudDeletionCompleted'),
        );
      }
      return;
    }
    if (action === 'export-repair-backup') {
      router.push('/settings');
      toast.warning(
        t('cloud.toKeepACopyUseExportInSettings', {
          action: t('backup.exportAsZip'),
          section: t('backup.backupRestore'),
        }),
      );
      return;
    }
    if (action === 'locate-retry-attachment') {
      await runAction(
        () => retrySyncAttentionReason(reason),
        t('cloud.cloudBackupRetryCompleted'),
      );
      return;
    }
    await runAction(
      () => retrySyncAttentionReason(reason),
      t('cloud.cloudBackupRetryCompleted'),
    );
  }, [
    completeJournalDeletion,
    router,
    runAction,
    snapshot.attentionReason,
    snapshot.recoveryAction,
    snapshot.revocationKind,
    t,
  ]);

  const handleDestructiveAction = useCallback(
    async (action: DestructiveAction | null) => {
      setDestructiveAction(null);
      const notice = dialogNoticeRef.current;
      dialogNoticeRef.current = null;
      if (!action) return;
      if (
        notice &&
        (action === 'apply-mass-deletion' ||
          action === 'replace-backup' ||
          action === 'finish-journal-deletion')
      ) {
        track('cloud_sync_attention_action', {
          reason: notice,
          action: action === 'finish-journal-deletion' ? 'review-erase-device' : action,
        });
      }
      if (action === 'disconnect') {
        await runConnectionAction(
          'disconnect',
          disconnectGoogleDrive,
          t('cloud.disconnectedYourJournalStaysOnThisPhone'),
          t('cloud.couldNotDisconnectTryAgain'),
        );
        return;
      }
      if (action === 'apply-mass-deletion') {
        await runAction(
          () => answerMassDeletion('apply'),
          t('cloud.massDeletion.applied'),
        );
        return;
      }
      if (action === 'replace-backup') {
        let removed = 0;
        await runAction(
          async () => {
            removed = await replaceUnreadableBackups();
          },
          () =>
            removed > 0
              ? t('cloud.replaceBackup.done')
              : t('cloud.cloudBackupRetryCompleted'),
        );
        return;
      }
      try {
        if (action === 'delete-backup') {
          await revokeCloudVault('backup-deleted');
          toast.success(t('cloud.cloudBackupDeleted'));
        } else if (action === 'delete-journal') {
          await completeJournalDeletion();
          return;
        } else if (action === 'reset-device') {
          await resetThisDeviceOnly();
          await clearLocalPresentation();
          return;
        } else {
          await completeJournalDeletion();
          return;
        }
        await refresh();
      } catch {
        toast.error(t('cloud.cloudBackupCouldNotBeUpdated'));
      }
    },
    [
      clearLocalPresentation,
      completeJournalDeletion,
      refresh,
      runAction,
      runConnectionAction,
      t,
    ],
  );

  const handleChooseDataAction = useCallback(async (action: DataAction) => {
    await manageDataSheetRef.current?.dismiss();
    setDestructiveAction(action);
  }, []);

  const actionCopy =
    destructiveAction === 'disconnect'
      ? {
          title: t('cloud.disconnectProviderFromThisDevice', {
            provider: providerName,
          }),
          description: t('cloud.localDataAndTheCloudBackupWillBothRemainOther'),
          button: t('cloud.disconnect'),
        }
      : destructiveAction === 'delete-backup'
        ? {
            title: t('cloud.deleteCloudBackup2'),
            description: t(
              'cloud.theCloudCopyWillBePermanentlyDeletedAfterVerificationLocal',
            ),
            button: t('cloud.deleteCloudBackup'),
          }
        : destructiveAction === 'delete-journal'
          ? {
              title: t('cloud.deleteJournalEverywhere2'),
              description: t('cloud.theCloudCopyAndThisDevicesJournalWillBePermanently'),
              button: t('cloud.deleteJournalEverywhere'),
            }
          : destructiveAction === 'apply-mass-deletion'
            ? {
                title: t('cloud.massDeletion.applyTitle'),
                description: t('cloud.massDeletion.applyDescription'),
                button: t('cloud.massDeletion.apply'),
              }
            : destructiveAction === 'replace-backup'
              ? {
                  title: t('cloud.replaceBackup.title'),
                  description: t('cloud.replaceBackup.description'),
                  button: t('cloud.replaceBackup.confirm'),
                }
              : destructiveAction === 'reset-device'
                ? {
                    title: t('cloud.resetThisDeviceOnly2'),
                    description: t(
                      'cloud.thisDeviceDisconnectsFirstThenDeletesItsLocalJournalThe',
                    ),
                    button: t('cloud.resetThisDeviceOnly'),
                  }
                : {
                    title: t('cloud.finishDeletingThisJournal'),
                    description: t(
                      'cloud.cloudDeletionIsAlreadyRecordedEraseTheRemainingJournalData',
                    ),
                    button: t('cloud.finishDeletion'),
                  };
  const restoreNote = restoreStatusNote(snapshot, t);
  const syncNowDisabled =
    actionRunning ||
    connectionAction !== null ||
    snapshot.status === 'syncing' ||
    snapshot.status === 'paused' ||
    snapshot.status === 'warning';
  const showsConnection =
    snapshot.configured ||
    snapshot.status === 'paused' ||
    Boolean(snapshot.attentionReason && snapshot.recoveryAction);

  // The notices the overview shows now, in the order the card shows them.
  const shownNotices: CloudSyncNoticeReason[] = [];
  if (stage === 'overview' && showsConnection) {
    if (snapshot.attentionReason && snapshot.recoveryAction) {
      shownNotices.push(snapshot.attentionReason);
    } else if (!snapshot.attentionReason) {
      if (snapshot.skippedHeads.unreadable > 0)
        shownNotices.push('other-device-unreadable');
      if (snapshot.skippedHeads.clockAhead > 0)
        shownNotices.push('other-device-clock-ahead');
    }
  }
  const shownNoticesKey = shownNotices.join(',');
  useEffect(() => {
    if (!shownNoticesKey) return;
    for (const reason of shownNoticesKey.split(',') as CloudSyncNoticeReason[]) {
      if (trackedNoticesRef.current.has(reason)) continue;
      trackedNoticesRef.current.add(reason);
      track('cloud_sync_attention_shown', { reason });
    }
  }, [shownNoticesKey]);

  return (
    <View className="flex-1 bg-background">
      <View className="flex-row items-center border-b border-border px-safe-or-4 pt-safe-or-3 pb-3">
        <Button
          variant="ghost"
          className="p-1 mr-1"
          onPress={handleBack}
          accessibilityLabel={t('common.back')}>
          <Icon as={isRTL ? ArrowRight : ArrowLeft} className="text-foreground" />
        </Button>
        {/* Wraps, then shrinks, so the largest text sizes never clip the title. */}
        <Text
          variant="h2"
          numberOfLines={2}
          adjustsFontSizeToFit
          className="flex-1 font-heading text-foreground py-1">
          {t('cloud.cloudBackupSync')}
        </Text>
      </View>

      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="px-safe-or-4 py-5 gap-4 pb-safe-or-8">
        {snapshot.revocationKind && (
          <View
            className="rounded-lg border border-destructive bg-destructive/10 p-4 gap-2"
            accessibilityRole="alert">
            <View className="flex-row items-center gap-2">
              <Icon as={AlertTriangle} className="text-destructive size-5" />
              <Text className="font-body-bold text-foreground">
                {snapshot.revocationKind === 'journal-deleted'
                  ? t('cloud.journalDeletionReceived')
                  : t('cloud.cloudBackupDeletionReceived')}
              </Text>
            </View>
            <Text className="text-sm text-foreground">
              {snapshot.revocationKind === 'journal-deleted'
                ? t('cloud.thisJournalWasDeletedEverywhereThisDeviceIsDisconnected')
                : t('cloud.thisCloudBackupWasDeletedLocalJournalDataRemainsOn')}
            </Text>
          </View>
        )}

        {(stage === 'disclosure' || stage === 'authorizing') && (
          <DisclosureCard
            busy={stage === 'authorizing'}
            onContinue={() => void handleAuthorize()}
          />
        )}

        {(stage === 'choose' || stage === 'working') && prepared && (
          <ConnectionChoice
            prepared={prepared}
            origin={origin}
            busy={stage === 'working'}
            snapshot={snapshot}
            onChoose={(vaultId) => void handleComplete(prepared, vaultId)}
            onCreate={() => void handleComplete(prepared, undefined, true)}
          />
        )}

        {stage === 'overview' &&
          (showsConnection ? (
            <>
              <View className="rounded-lg border border-border bg-card p-4 gap-3">
                <View className="flex-row items-center justify-between gap-3">
                  <View className="flex-row items-center gap-3 flex-1">
                    <Icon
                      as={snapshot.status === 'warning' ? AlertTriangle : Cloud}
                      className={
                        snapshot.status === 'warning'
                          ? 'text-destructive size-6'
                          : 'text-foreground size-6'
                      }
                    />
                    <View className="flex-1">
                      <Text className="font-body-bold text-foreground">
                        {/* Disconnect stops sync first; never read that as up to date. */}
                        {connectionAction === 'disconnect'
                          ? t('cloud.disconnecting')
                          : statusLabel(snapshot.status, t)}
                      </Text>
                      <Text selectable className="text-sm text-foreground">
                        {snapshot.accountLabel ?? t('cloud.googleDrive')}
                      </Text>
                    </View>
                  </View>
                </View>
                <Text className="text-sm text-foreground">
                  {pendingWork ??
                    (snapshot.lastSuccessAt
                      ? t('cloud.lastSuccessfulSyncDate', {
                          date: formatLocalizedDate(snapshot.lastSuccessAt, t, {
                            relative: true,
                          }),
                        })
                      : t('cloud.waitingForTheFirstSuccessfulSync'))}
                </Text>
                {snapshot.attentionReason && snapshot.recoveryAction && (
                  <View
                    className="gap-3 rounded-xl border border-destructive/50 bg-destructive/10 p-3"
                    accessibilityRole="alert"
                    accessibilityLiveRegion="polite">
                    <Text className="text-sm text-foreground">
                      {attentionReasonMessage(snapshot.attentionReason, t)}
                    </Text>
                    {/* Some recovery labels are long: let the button wrap. */}
                    <Button
                      variant="outline"
                      className="h-auto min-h-10 max-w-full py-2"
                      disabled={actionRunning || connectionAction !== null}
                      accessibilityState={{
                        busy: actionRunning,
                        disabled: actionRunning || connectionAction !== null,
                      }}
                      onPress={() => void handleRecoveryAction()}
                      accessibilityLabel={recoveryActionLabel(
                        snapshot.recoveryAction,
                        t,
                      )}>
                      {actionRunning && (
                        <SpinningRefreshIcon className="text-foreground size-5" />
                      )}
                      <Text className="shrink text-center">
                        {recoveryActionLabel(snapshot.recoveryAction, t)}
                      </Text>
                    </Button>
                    {snapshot.attentionReason === 'mass-deletion' && (
                      <Button
                        variant="ghost"
                        className="h-auto min-h-10 max-w-full py-2"
                        disabled={actionRunning || connectionAction !== null}
                        accessibilityState={{
                          disabled: actionRunning || connectionAction !== null,
                        }}
                        onPress={() => {
                          dialogNoticeRef.current = 'mass-deletion';
                          setDestructiveAction('apply-mass-deletion');
                        }}
                        accessibilityLabel={t('cloud.massDeletion.apply')}>
                        <Text className="shrink text-center">
                          {t('cloud.massDeletion.apply')}
                        </Text>
                      </Button>
                    )}
                  </View>
                )}
                {!snapshot.attentionReason &&
                  (snapshot.skippedHeads.unreadable > 0 ||
                    snapshot.skippedHeads.clockAhead > 0) && (
                    <View
                      className="gap-3 rounded-xl border border-border bg-muted p-3"
                      accessibilityLiveRegion="polite">
                      {snapshot.skippedHeads.unreadable > 0 && (
                        <Text className="text-sm text-foreground">
                          {t('cloud.skippedHeads.unreadable')}
                        </Text>
                      )}
                      {snapshot.skippedHeads.clockAhead > 0 && (
                        <Text className="text-sm text-foreground">
                          {t('cloud.skippedHeads.clockAhead')}
                        </Text>
                      )}
                      {snapshot.skippedHeads.unreadable > 0 && (
                        <Button
                          variant="outline"
                          className="h-auto min-h-10 max-w-full py-2"
                          disabled={actionRunning || connectionAction !== null}
                          accessibilityState={{
                            disabled: actionRunning || connectionAction !== null,
                          }}
                          onPress={() => {
                            dialogNoticeRef.current = 'other-device-unreadable';
                            setDestructiveAction('replace-backup');
                          }}
                          accessibilityLabel={t('cloud.replaceBackup.action')}>
                          <Text className="shrink text-center">
                            {t('cloud.replaceBackup.action')}
                          </Text>
                        </Button>
                      )}
                    </View>
                  )}
                {snapshot.status === 'syncing' && snapshot.activityPhase && (
                  <SyncStatusLine
                    phase={snapshot.activityPhase}
                    initialRestore={snapshot.initialRestore}
                    progress={syncProgress.progress}
                  />
                )}
                {snapshot.status !== 'syncing' &&
                  syncProgress.idleWait === 'wifi-only-media' &&
                  // The pending-work line already counts uploads waiting for Wi-Fi.
                  snapshot.waitingUploadCount === 0 &&
                  pendingWork && (
                    <Text
                      className="text-sm text-foreground"
                      accessibilityLiveRegion="polite">
                      {t('cloud.progress.waitingForWifi')}
                    </Text>
                  )}
                {restoreNote && (
                  <Text
                    className="text-sm text-foreground"
                    accessibilityLiveRegion="polite">
                    {restoreNote}
                  </Text>
                )}
                <Button
                  variant="primary"
                  size="lg"
                  disabled={syncNowDisabled}
                  onPress={() => void runAction(syncNow, t('cloud.syncCompleted'))}
                  accessibilityLabel={t('cloud.syncNow')}
                  accessibilityState={{
                    disabled: syncNowDisabled,
                    busy: snapshot.status === 'syncing',
                  }}
                  accessibilityHint={syncNowReason ?? undefined}>
                  {snapshot.status === 'syncing' ? (
                    <SpinningRefreshIcon className="text-primary-foreground size-5" />
                  ) : (
                    <Icon as={RefreshCw} className="text-primary-foreground size-5" />
                  )}
                  <Text>
                    {snapshot.status === 'syncing'
                      ? t('cloud.syncing')
                      : t('cloud.syncNow')}
                  </Text>
                </Button>
                {syncNowReason && (
                  <Text className="text-sm text-foreground">{syncNowReason}</Text>
                )}
              </View>

              <ConflictsCard refreshToken={snapshot} />

              <View className="rounded-lg border border-border bg-card overflow-hidden">
                <SettingsRow
                  icon={Wifi}
                  label={t('cloud.syncMediaOnWiFiOnly')}
                  description={t('cloud.photosAndVoiceNotesSyncOnlyOnWiFi')}
                  onPress={() => setWifiOnly(!wifiOnly)}
                  role="switch"
                  accessibilityLabel={t('cloud.syncMediaOnWiFiOnly')}
                  accessibilityHint={t('cloud.photosAndVoiceNotesSyncOnlyOnWiFi')}
                  accessibilityState={{ checked: wifiOnly }}
                  className="rounded-none px-4"
                  rightElement={
                    <View
                      pointerEvents="none"
                      accessible={false}
                      importantForAccessibility="no-hide-descendants">
                      <Switch checked={wifiOnly} />
                    </View>
                  }
                />
                <SettingsRow
                  icon={CloudOff}
                  label={t('cloud.pauseSync')}
                  description={
                    connectionAction === 'pause'
                      ? t('cloud.pausing')
                      : t('cloud.editsRemainSafelyQueuedOnThisDevice')
                  }
                  disabled={connectionAction !== null}
                  onPress={() => {
                    // The switch follows the stored state, not this tap: a
                    // running pass may still be stopping.
                    const pause = snapshot.status !== 'paused';
                    void runConnectionAction(
                      pause ? 'pause' : 'resume',
                      () => setCloudSyncPaused(pause),
                      pause ? t('cloud.syncPaused') : t('cloud.syncResumed'),
                    );
                  }}
                  role="switch"
                  accessibilityLabel={t('cloud.pauseSync')}
                  accessibilityHint={t('cloud.editsRemainSafelyQueuedOnThisDevice')}
                  accessibilityState={{
                    checked: snapshot.status === 'paused',
                    busy: connectionAction === 'pause' || connectionAction === 'resume',
                    disabled: connectionAction !== null,
                  }}
                  className="rounded-none px-4"
                  rightElement={
                    <View
                      className="flex-row items-center gap-2"
                      pointerEvents="none"
                      accessible={false}
                      importantForAccessibility="no-hide-descendants">
                      {(connectionAction === 'pause' ||
                        connectionAction === 'resume') && (
                        <ActivityIndicator size="small" colorClassName="accent-primary" />
                      )}
                      <Switch checked={snapshot.status === 'paused'} />
                    </View>
                  }
                  isLast
                />
              </View>

              <OtherVersionsRow />

              <View className="rounded-lg border border-border bg-card overflow-hidden">
                <SettingsRow
                  icon={History}
                  label={t('cloud.history.title')}
                  description={t('cloud.history.row')}
                  onPress={() => router.push('/backup-history' as Href)}
                  disabled={connectionAction !== null}
                  accessibilityLabel={t('cloud.history.title')}
                  accessibilityHint={t('cloud.history.row')}
                  accessibilityState={{ disabled: connectionAction !== null }}
                  className="rounded-none px-4"
                  showChevron
                  isLast
                />
              </View>

              <View className="rounded-lg border border-border bg-card overflow-hidden">
                <SettingsRow
                  icon={Unplug}
                  label={
                    connectionAction === 'disconnect'
                      ? t('cloud.disconnecting')
                      : disconnectLabel
                  }
                  description={t('cloud.keepLocalDataAndTheCloudCopy')}
                  disabled={connectionAction !== null}
                  onPress={() => setDestructiveAction('disconnect')}
                  accessibilityLabel={
                    connectionAction === 'disconnect'
                      ? t('cloud.disconnecting')
                      : disconnectLabel
                  }
                  accessibilityHint={t('cloud.keepLocalDataAndTheCloudCopy')}
                  accessibilityState={{
                    busy: connectionAction === 'disconnect',
                    disabled: connectionAction !== null,
                  }}
                  rightElement={
                    connectionAction === 'disconnect' ? (
                      <ActivityIndicator size="small" colorClassName="accent-primary" />
                    ) : undefined
                  }
                  className="rounded-none px-4"
                  isLast
                />
              </View>

              <View className="rounded-lg border border-destructive/50 bg-card overflow-hidden">
                <SettingsRow
                  icon={Trash2}
                  label={t('cloud.deleteOrResetData')}
                  description={t('cloud.chooseWhichCopiesOfYourJournalToRemove')}
                  onPress={() => void manageDataSheetRef.current?.present()}
                  accessibilityLabel={t('cloud.deleteOrResetData')}
                  accessibilityHint={t('cloud.chooseWhichCopiesOfYourJournalToRemove')}
                  className="rounded-none px-4"
                  showChevron
                  isLast
                />
              </View>
            </>
          ) : (
            <View className="rounded-lg border border-border bg-card p-5 gap-4">
              <View className="items-center gap-3">
                <Icon as={Cloud} className="text-foreground size-10" />
                <Text variant="h3" className="text-center text-foreground">
                  {t('cloud.optionalCloudBackup')}
                </Text>
                <Text className="text-center text-foreground">
                  {t('cloud.backUpAndSyncYourJournalWithYourOwnGoogle')}
                </Text>
              </View>
              <Button variant="primary" size="lg" onPress={() => setStage('disclosure')}>
                <Text>{t('cloud.connectGoogleDrive')}</Text>
              </Button>
            </View>
          ))}
        {/* Conflicts and other versions outlive the connection, so they stay
            reachable after Disconnect; the Home notice points here. */}
        {stage === 'overview' && !showsConnection && (
          <>
            <ConflictsCard refreshToken={snapshot} />
            <OtherVersionsRow />
          </>
        )}
      </ScrollView>

      <TrueSheet
        ref={manageDataSheetRef}
        detents={['auto']}
        cornerRadius={sheetRadius}
        grabber
        grabberOptions={{
          topMargin: 8,
          color: mutedForegroundColor as string,
          adaptive: false,
        }}
        backgroundStyle={{ backgroundColor: sheetBackgroundColor as string }}>
        <View className="bg-background pt-2 pb-8">
          <View className="flex-row items-center justify-between px-5 pt-3 pb-2">
            <Text className="text-xl font-body-bold text-foreground">
              {t('cloud.deleteOrResetData')}
            </Text>
            <Button
              onPress={() => void manageDataSheetRef.current?.dismiss()}
              variant="ghost"
              className="p-1 -mr-2"
              accessibilityLabel={t('common.close')}>
              <Icon as={X} className="text-foreground" />
            </Button>
          </View>

          <Text className="px-5 pb-3 text-sm text-muted-foreground">
            {t('cloud.chooseWhichCopiesOfYourJournalToRemove')}
          </Text>

          <View className="mx-4 rounded-lg border border-destructive/50 bg-card overflow-hidden">
            <SettingsRow
              icon={CloudOff}
              label={t('cloud.deleteCloudBackup')}
              description={t('cloud.keepLocalJournalData')}
              onPress={() => void handleChooseDataAction('delete-backup')}
              accessibilityLabel={t('cloud.deleteCloudBackup')}
              accessibilityHint={t('cloud.keepLocalJournalData')}
              className="rounded-none px-4"
            />
            <SettingsRow
              icon={Smartphone}
              label={t('cloud.resetThisDeviceOnly')}
              description={t('cloud.keepTheCloudCopyAndOtherDevices')}
              onPress={() => void handleChooseDataAction('reset-device')}
              accessibilityLabel={t('cloud.resetThisDeviceOnly')}
              accessibilityHint={t('cloud.keepTheCloudCopyAndOtherDevices')}
              className="rounded-none px-4"
            />
            <SettingsRow
              icon={Trash2}
              label={t('cloud.deleteJournalEverywhere')}
              description={t('cloud.deleteCloudAndLocalJournalData')}
              onPress={() => void handleChooseDataAction('delete-journal')}
              accessibilityLabel={t('cloud.deleteJournalEverywhere')}
              accessibilityHint={t('cloud.deleteCloudAndLocalJournalData')}
              className="rounded-none px-4"
              isLast
            />
          </View>
        </View>
      </TrueSheet>

      <AlertDialog
        open={destructiveAction !== null}
        onOpenChange={(open) => {
          if (!open) {
            dialogNoticeRef.current = null;
            setDestructiveAction(null);
          }
        }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{actionCopy.title}</AlertDialogTitle>
            <AlertDialogDescription>{actionCopy.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>{t('common.cancel')}</Text>
            </AlertDialogCancel>
            <AlertDialogDestructiveAction
              delaySeconds={DELETE_CONFIRM_DELAY_SECONDS}
              onPress={() => void handleDestructiveAction(destructiveAction)}>
              <Text>{actionCopy.button}</Text>
            </AlertDialogDestructiveAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {deletingJournalEverywhere && (
        <View
          className="absolute inset-0 z-50 items-center justify-center bg-background/95 px-safe-or-6"
          accessibilityViewIsModal
          accessibilityRole="progressbar"
          accessibilityLabel={t('cloud.deletingJournalEverywhere')}
          accessibilityLiveRegion="assertive">
          <View className="w-full max-w-md items-center gap-4 rounded-xl border border-border bg-card p-6">
            <ActivityIndicator size="large" colorClassName="accent-primary" />
            <Text variant="h3" className="text-center text-foreground">
              {t('cloud.deletingJournalEverywhere')}
            </Text>
            <Text className="text-center text-muted-foreground">
              {t('cloud.removingTheCloudBackupAndJournalData')}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

function DisclosureCard({ busy, onContinue }: { busy: boolean; onContinue: () => void }) {
  const { t } = useTranslation();
  return (
    <View className="rounded-lg border border-border bg-card p-5 gap-4">
      <View className="flex-row items-center gap-3">
        <Icon as={ShieldCheck} className="text-foreground size-7" />
        <Text variant="h3" className="text-foreground flex-1">
          {t('cloud.beforeYouConnect')}
        </Text>
      </View>
      <Text className="text-foreground">
        {t('cloud.backupsAreEncryptedInTransitAndAtRestByGoogle')}
      </Text>
      <Text className="font-body-semibold text-foreground">
        {t('cloud.ifGoogleShowsADriveAccessCheckboxSelectItBackup')}
      </Text>
      <Text className="text-foreground">
        {t('cloud.yourGoogleEmailIsStoredSecurelyOnThisDeviceTo')}
      </Text>
      <Button variant="primary" size="lg" disabled={busy} onPress={onContinue}>
        {busy && <ActivityIndicator colorClassName="accent-primary-foreground" />}
        <Text>{busy ? t('cloud.connecting') : t('cloud.connectGoogleDrive')}</Text>
      </Button>
    </View>
  );
}

function ConnectionChoice({
  prepared,
  origin,
  busy,
  snapshot,
  onChoose,
  onCreate,
}: {
  prepared: PreparedGoogleConnection;
  origin: 'settings' | 'onboarding';
  busy: boolean;
  snapshot: ReturnType<typeof useCloudSyncSnapshot>['snapshot'];
  onChoose: (vaultId: string) => void;
  onCreate: () => void;
}) {
  const { t, locale } = useTranslation();
  // Listed so the user knows the backup is there, but never offered (#251).
  const updateRequired = prepared.updateRequiredVaults.map((vault, index) => {
    const label = backupLastUpdatedLabel(
      vault,
      prepared.availableVaults.length + index,
      t,
      locale,
    );
    return (
      <View
        key={vault.vaultId}
        accessible
        accessibilityRole="text"
        accessibilityLabel={`${label}. ${t('cloud.updateToUseThisBackup')}`}
        className="w-full rounded-md bg-muted px-4 py-3 gap-0.5">
        <Text className="font-body-bold text-foreground">{label}</Text>
        <Text className="text-sm text-foreground">
          {t('cloud.updateToUseThisBackup')}
        </Text>
      </View>
    );
  });
  return (
    <View className="rounded-lg border border-border bg-card p-5 gap-4">
      <View className="flex-row items-center gap-3">
        <Icon as={CheckCircle2} className="text-foreground size-7" />
        <View className="flex-1">
          <Text variant="h3" className="text-foreground">
            {t('cloud.googleDriveConnected')}
          </Text>
          <Text selectable className="text-sm text-foreground">
            {prepared.accountLabel}
          </Text>
        </View>
      </View>
      {prepared.availableVaults.length > 0 ? (
        <>
          {!busy && (
            <Text className="text-foreground">
              {prepared.localHasData
                ? t('cloud.chooseABackupToMergeWithThisJournalBothSides')
                : t('cloud.chooseABackupToRestoreOnThisDevice')}
            </Text>
          )}
          {prepared.availableVaults.map((vault, index) => (
            <Button
              key={vault.vaultId}
              variant="outline"
              size="flex"
              className="w-full justify-start px-4 py-3"
              disabled={busy}
              onPress={() => onChoose(vault.vaultId)}
              accessibilityLabel={`${
                prepared.localHasData ? t('cloud.merge') : t('cloud.restoreCloudBackup')
              }. ${backupLastUpdatedLabel(vault, index, t, locale)}`}>
              <View className="flex-1 gap-0.5">
                <Text className="font-body-bold text-foreground">
                  {backupLastUpdatedLabel(vault, index, t, locale)}
                </Text>
                <Text className="text-sm text-foreground">
                  {prepared.localHasData
                    ? t('cloud.merge')
                    : t('cloud.restoreCloudBackup')}
                </Text>
              </View>
            </Button>
          ))}
          {updateRequired}
          {prepared.unreadableBackupCount > 0 && (
            <Text className="text-sm text-foreground">
              {t('cloud.someBackupsInThisAccountCouldNotBeRead')}
            </Text>
          )}
        </>
      ) : origin === 'settings' ? (
        <>
          {updateRequired}
          <Text className="text-foreground">
            {prepared.unreadableBackupCount > 0 || updateRequired.length > 0
              ? t('cloud.backupFoundButCouldNotBeReadCreateNew')
              : t('cloud.noExistingTackbokBackupWasFoundCreateOneForThis')}
          </Text>
          <Button variant="primary" size="lg" disabled={busy} onPress={onCreate}>
            <Text>{t('cloud.createCloudBackup')}</Text>
          </Button>
        </>
      ) : null}
      {busy && <SetupProgress snapshot={snapshot} />}
    </View>
  );
}
