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
 * Returns the sync, which settles when it is done, or null when the pull starts
 * nothing: a paused or broken backup explains why, and a sync that is already
 * running is shown by the header's cloud icon.
 */
export function startPullToSync(
  status: CloudSyncSnapshot['status'],
  t: TranslationFunction,
  refresh: () => Promise<void>,
): Promise<void> | null {
  const unavailable = syncNowUnavailableReason(status, t);
  if (unavailable) {
    toast.info(unavailable);
    return null;
  }
  if (pullSyncRunning || status === 'syncing') return null;
  pullSyncRunning = true;
  return finishPullToSync(t, refresh);
}

async function finishPullToSync(
  t: TranslationFunction,
  refresh: () => Promise<void>,
): Promise<void> {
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
    // Raise the spinner only for a pull that starts a sync, so it never flashes.
    const sync = startPullToSync(snapshot.status, t, refresh);
    if (!sync) return;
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
    void sync.finally(release);
  }, [enabled, refresh, snapshot.status, t]);

  return { enabled, refreshing, onRefresh };
}
