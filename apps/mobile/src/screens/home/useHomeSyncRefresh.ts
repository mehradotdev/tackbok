import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from '~/components/ui/toast';
import { useTranslation } from '~/lib/i18n';
import type { TranslationFunction } from '~/lib/i18n/types';
import {
  CloudSyncActionError,
  syncNow,
  useCloudSyncSnapshot,
  type CloudSyncSnapshot,
} from '~/lib/cloudSync/ui';
import { SyncCancelledError } from '~/lib/cloudSync/snapshot/sync/errors';
import {
  cloudSyncFailureMessage,
  syncNowUnavailableReason,
} from '~/screens/cloudBackup/copy';

/**
 * Drive syncs can take minutes, so the pull spinner lets go after this and the
 * header's cloud icon shows the rest.
 */
export const PULL_SPINNER_MAX_MS = 2500;

// One pull-started sync at a time, across Home remounts.
let pullSyncRunning = false;

/**
 * Sync now from a pull on Home, with the Cloud Backup screen's feedback.
 * Resolves when the sync settles. A pull while a sync is running does nothing
 * more: the header's cloud icon already shows that sync.
 */
export async function runPullToSync(
  status: CloudSyncSnapshot['status'],
  t: TranslationFunction,
  refresh: () => Promise<void>,
): Promise<void> {
  const unavailable = syncNowUnavailableReason(status, t);
  if (unavailable) {
    toast.info(unavailable);
    return;
  }
  if (pullSyncRunning || status === 'syncing') return;
  pullSyncRunning = true;
  try {
    if (!(await syncNow())) throw new Error('sync did not complete');
    await refresh();
    toast.success(t('cloud.syncCompleted'));
  } catch (error) {
    // Pause or Disconnect stopped this pass and reports its own outcome.
    if (error instanceof SyncCancelledError) return;
    toast.error(
      error instanceof CloudSyncActionError
        ? cloudSyncFailureMessage(error.category, t)
        : t('cloud.cloudBackupCouldNotBeUpdated'),
    );
  } finally {
    pullSyncRunning = false;
  }
}

/**
 * Pull-to-refresh props for Home's timeline. The control stays mounted and is
 * only `enabled` with a cloud backup: adding or removing a scroll view's
 * refresh control remounts the whole list.
 */
export function useHomeSyncRefresh(): {
  enabled: boolean;
  refreshing: boolean;
  onRefresh: () => void;
} {
  const { t } = useTranslation();
  const { snapshot, refresh } = useCloudSyncSnapshot();
  const enabled = snapshot.configured;
  const [refreshing, setRefreshing] = useState(false);
  // The pull that owns the spinner; an older pull's release must not end it.
  const pullRef = useRef(0);
  const refreshingRef = useRef(false);
  const releaseRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (releaseRef.current) clearTimeout(releaseRef.current);
    };
  }, []);

  const onRefresh = useCallback(() => {
    // The spinner is still up for an earlier pull; leave it to that one.
    if (!enabled || refreshingRef.current) return;
    const pull = ++pullRef.current;
    const release = () => {
      if (pullRef.current !== pull || !refreshingRef.current) return;
      if (releaseRef.current) clearTimeout(releaseRef.current);
      releaseRef.current = null;
      refreshingRef.current = false;
      if (mountedRef.current) setRefreshing(false);
    };
    refreshingRef.current = true;
    setRefreshing(true);
    releaseRef.current = setTimeout(release, PULL_SPINNER_MAX_MS);
    void runPullToSync(snapshot.status, t, refresh).finally(release);
  }, [enabled, refresh, snapshot.status, t]);

  return { enabled, refreshing, onRefresh };
}
