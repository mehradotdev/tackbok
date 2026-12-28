import { eq } from 'drizzle-orm';
import { entries, userProfile } from '~/db';
import { hydrateProfileCache } from '~/lib/settings';
import {
  type BackupImportSummary,
  GRATITUDE_APP_CONFIG_PATH,
  GRATITUDE_APP_DATA_PATHS,
  type ImportMode,
} from '../types';
import { type ImportProgressCallback, reportImportProgress } from '../progress';
import {
  createBackupImportSummary,
  createSummaryCounterMetrics,
  modeForReadData,
  recordImportWarning,
} from '../summary';
import {
  buildGratitudeAppPortablePayload,
  ensurePortablePromptTitles,
  importPortableEntries,
  upsertPortableTags,
} from '../portable';
import {
  cleanupImportedFiles,
  isZipFile,
  loadZipFromUri,
  readSafeZipBytes,
  writeImportedPhoto,
} from '../archiveUtils';
import { getImportTotals } from './helpers';
import {
  PROFILE_ROW_ID,
  runInCloudSyncTransaction,
  updateProfileInTransaction,
} from '~/lib/cloudSync/storage/repositories';

export async function importFromGratitudeAppBackup(
  uri: string,
  requestedMode: ImportMode,
  onProgress?: ImportProgressCallback,
): Promise<BackupImportSummary> {
  if (!isZipFile(uri)) {
    throw new Error('Gratitude import requires a ZIP backup');
  }

  reportImportProgress(onProgress, 'gratitudeApp', 'reading', 0.2);

  const zip = await loadZipFromUri(uri);
  try {
    reportImportProgress(onProgress, 'gratitudeApp', 'validating', 0.2);

    const gratitudeAppPayload = await buildGratitudeAppPortablePayload(zip);
    const { portableEntries, portablePrompts, portableTags, profile } =
      gratitudeAppPayload;
    const totals = getImportTotals(portableEntries, portableTags, portablePrompts);
    const summary = createBackupImportSummary();
    const mode = modeForReadData(zip, GRATITUDE_APP_DATA_PATHS, requestedMode, summary);
    const createdFiles: string[] = [];
    let importedProfileImageUri: string | null = null;
    let profileImageDamaged = false;
    let keepProfileImage = false;
    // The name and the photo's path come from this file.
    const profileDamaged = zip.isEntryDamaged(GRATITUDE_APP_CONFIG_PATH);
    let keepProfileName = false;

    reportImportProgress(onProgress, 'gratitudeApp', 'profile', 0.1, totals);

    try {
      if (profile.imagePath) {
        try {
          const bytes = await readSafeZipBytes(zip, profile.imagePath);
          const profileImage = await writeImportedPhoto(bytes, profile.imagePath);
          importedProfileImageUri = profileImage.uri;
          createdFiles.push(profileImage.uri);
          // Reported, but still used if there is no photo to lose: it may open.
          profileImageDamaged = zip.isEntryDamaged(profile.imagePath);
          if (profileImageDamaged)
            throw new Error('The file does not match its checksum');
        } catch (error) {
          const message = `Could not restore profile image "${profile.imagePath}".`;
          recordImportWarning(summary, {
            kind: 'profile-asset',
            message,
            assetPath: profile.imagePath,
          });
          console.warn(`[backupImport:gratitudeApp] ${message}`, error);
        }
      }

      reportImportProgress(onProgress, 'gratitudeApp', 'taxonomy', 0.1, {
        ...totals,
        ...createSummaryCounterMetrics(summary),
      });

      await runInCloudSyncTransaction(async (tx) => {
        const tagMap = await upsertPortableTags(tx, portableTags, summary);
        await ensurePortablePromptTitles(tx, portablePrompts, summary);
        reportImportProgress(onProgress, 'gratitudeApp', 'taxonomy', 1, {
          ...totals,
          ...createSummaryCounterMetrics(summary),
        });

        // TODO: If imports ever get slow on large journals, profile this query first.
        // A chunked lookup by incoming portable note IDs may scale better than
        // materializing every existing note_id up front.
        const existingEntries = await tx
          .select({ note_id: entries.note_id })
          .from(entries);
        const existingNoteIds = new Set(existingEntries.map((entry) => entry.note_id));

        await importPortableEntries(
          tx,
          portableEntries,
          existingNoteIds,
          tagMap,
          summary,
          mode,
          zip,
          createdFiles,
          'gratitudeApp',
          onProgress,
        );

        // Damaged data never replaces the current name or photo.
        if (profileDamaged || profileImageDamaged) {
          const [currentProfile] = await tx
            .select()
            .from(userProfile)
            .where(eq(userProfile.profile_id, PROFILE_ROW_ID))
            .limit(1);
          keepProfileImage = !!currentProfile?.photo_asset_id;
          keepProfileName = profileDamaged && !!currentProfile?.display_name;
        }
      });
    } catch (error) {
      cleanupImportedFiles(createdFiles);
      throw error;
    }

    reportImportProgress(onProgress, 'gratitudeApp', 'finishing', 0.7, {
      ...totals,
      processedEntries: portableEntries.length,
      ...createSummaryCounterMetrics(summary),
    });

    if (importedProfileImageUri && keepProfileImage) {
      cleanupImportedFiles([importedProfileImageUri]);
      importedProfileImageUri = null;
    }

    let profilePhotoCommitted = false;
    try {
      if (profile.name != null && !keepProfileName) {
        const displayName = profile.name.trim() ? profile.name.trim() : null;
        await runInCloudSyncTransaction((tx) =>
          updateProfileInTransaction(tx, { displayName }),
        );
        hydrateProfileCache({ profileName: displayName });
      }
      if (importedProfileImageUri) {
        const photoUri = importedProfileImageUri;
        await runInCloudSyncTransaction((tx) =>
          updateProfileInTransaction(tx, { photoUri }),
        );
        profilePhotoCommitted = true;
        hydrateProfileCache({ profileImageUri: photoUri });
      }
    } catch (error) {
      // Once committed, the profile row references the imported photo, so it
      // must stay. The cache is rebuilt from SQLite on the next launch.
      if (importedProfileImageUri && !profilePhotoCommitted) {
        cleanupImportedFiles([importedProfileImageUri]);
      }
      recordImportWarning(summary, {
        kind: 'profile-settings',
        message: 'Imported entries, but could not apply imported profile settings.',
      });
      console.warn(
        '[backupImport:gratitudeApp] Imported entries, but could not apply imported profile settings.',
        error,
      );
    }

    reportImportProgress(onProgress, 'gratitudeApp', 'finishing', 1, {
      ...totals,
      processedEntries: portableEntries.length,
      ...createSummaryCounterMetrics(summary),
    });

    return summary;
  } finally {
    await zip.close();
  }
}
