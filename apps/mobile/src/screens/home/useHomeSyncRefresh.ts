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
 * Resolves when the sync settles; a sync already running is left alone.
 */
export async function runPullToSync(
  status: CloudSyncSnapshot['status'],
  t: TranslationFunction,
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

/** Pull-to-refresh props for Home's timeline; null without a cloud backup. */
export function useHomeSyncRefresh(): {
  refreshing: boolean;
  onRefresh: () => void;
} | null {
  const { t } = useTranslation();
  const { snapshot } = useCloudSyncSnapshot();
  const [refreshing, setRefreshing] = useState(false);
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
    const release = () => {
      if (releaseRef.current) clearTimeout(releaseRef.current);
      releaseRef.current = null;
      if (mountedRef.current) setRefreshing(false);
    };
    setRefreshing(true);
    if (releaseRef.current) clearTimeout(releaseRef.current);
    releaseRef.current = setTimeout(release, PULL_SPINNER_MAX_MS);
    void runPullToSync(snapshot.status, t).finally(release);
  }, [snapshot.status, t]);

  return snapshot.configured ? { refreshing, onRefresh } : null;
}
