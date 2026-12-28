import { addCloudSyncMutationListener } from '~/lib/cloudSync/runtime/mutationSignal';
import { importFromTackbokBackup } from './tackbok';

const spyOn = jest.spyOn;

const mockUserProfileTable = { profile_id: 'profile_id' };
let mockCurrentProfile: Record<string, string | null> | undefined;
function selectFromTable(table: unknown) {
  if (table !== mockUserProfileTable) return Promise.resolve([]);
  return {
    where: () => ({
      limit: async () => (mockCurrentProfile ? [mockCurrentProfile] : []),
    }),
  };
}
const txSelectFrom = jest.fn(selectFromTable);
const txSelect = jest.fn(() => ({ from: txSelectFrom }));
const tx = { select: txSelect };
const mockTransaction = jest.fn(
  async (callback: (transaction: typeof tx) => Promise<void>) => callback(tx),
);
const mockIsZipFile = jest.fn((_uri: string): boolean => true);
const mockLoadZipFromUri = jest.fn(
  async (
    _uri: string,
  ): Promise<{ close: () => Promise<void>; isEntryDamaged: () => boolean }> => ({
    close: jest.fn(async () => undefined),
    isEntryDamaged: () => false,
  }),
);
const mockReadSafeZipJson = jest.fn(
  async (_zip: unknown, _path: string): Promise<unknown> => undefined,
);
const mockAssertZipJsonBudget = jest.fn((_zip: unknown, _paths: readonly string[]) => {});
const mockReadSafeZipBytes = jest.fn(
  async (_zip: unknown, _path: string) => new Uint8Array(),
);
const mockWriteImportedPhoto = jest.fn(
  async (_bytes: Uint8Array, _path: string): Promise<{ uri: string }> => ({
    uri: 'photos/imported.jpg',
  }),
);
const mockCleanupImportedFiles = jest.fn((_relativeUris: string[]): void => {});
const mockUpsertPortableTags = jest.fn(
  async (
    _tx: unknown,
    _portableTags: unknown,
    _summary: unknown,
  ): Promise<Map<string, string>> => new Map(),
);
const mockEnsurePortablePromptTitles = jest.fn(
  async (
    _tx: unknown,
    _portablePrompts: unknown,
    _summary: unknown,
  ): Promise<Set<string>> => new Set(),
);
const mockImportPortableEntries = jest.fn(
  async (
    _tx: unknown,
    _portableEntries: unknown,
    _existingNoteIds: unknown,
    _tagMap: unknown,
    _summary: unknown,
    _mode: unknown,
    _zip: unknown,
    _createdFiles: string[],
    _source: unknown,
  ): Promise<void> => undefined,
);
const mockGetImportTotals = jest.fn(() => ({
  totalEntries: 0,
  totalTags: 0,
  totalPrompts: 0,
}));
const mockHydrateProfileCache = jest.fn((_profile?: unknown) => undefined);
const mockUpdateProfileInTransaction = jest.fn(
  async (_tx?: unknown, _profile?: unknown, _context?: unknown) => undefined,
);

jest.mock('~/db', () => ({
  db: {
    transaction: (callback: (transaction: typeof tx) => Promise<void>) =>
      mockTransaction(callback),
  },
  entries: { note_id: 'note_id' },
  runExclusiveDbTransaction: (callback: (transaction: typeof tx) => Promise<void>) =>
    mockTransaction(callback),
  // Read lazily: the module factory runs before this file's constants exist.
  get userProfile() {
    return mockUserProfileTable;
  },
}));

jest.mock('~/lib/settings', () => ({
  hydrateProfileCache: (profile: unknown) => mockHydrateProfileCache(profile),
}));

// The real transaction helper runs so its commit contract is exercised.
jest.mock('~/lib/cloudSync/storage/repositories', () => ({
  ...jest.requireActual('~/lib/cloudSync/storage/repositories'),
  updateProfileInTransaction: (txArg: unknown, profile: unknown, context: unknown) =>
    mockUpdateProfileInTransaction(txArg, profile, context),
}));

jest.mock('react-native', () => ({
  Image: {
    getSize: (_uri: string, onSuccess: (width: number, height: number) => void) =>
      onSuccess(1, 1),
  },
  Platform: { OS: 'ios' },
}));

jest.mock('expo-crypto', () => ({
  randomUUID: jest.fn(() => '123e4567-e89b-42d3-a456-426614174000'),
}));

// Keep these mocks inline: the import flow needs a custom File/Directory surface
// for archive reads, which is intentionally narrower than the shared manual mocks.
jest.mock('expo-file-system', () => ({
  Directory: class MockDirectory {
    exists = true;
    create() {}
  },
  File: class MockFile {
    exists = true;
    uri = '/tmp/mock';
    size = 0;
    write(..._args: unknown[]) {}
    delete() {
      this.exists = false;
    }
    copy(..._args: unknown[]) {}
    open() {
      return {
        readBytesSync: (_length: number) => new Uint8Array(),
        close: () => {},
      };
    }
  },
  Paths: { document: '/tmp', cache: '/tmp' },
}));

jest.mock('expo-sharing', () => ({
  isAvailableAsync: async () => false,
  shareAsync: async () => undefined,
}));

jest.mock('~/lib/photoUtils', () => ({
  deletePhotoFile: () => {},
  photoFileExists: () => true,
}));

jest.mock('~/lib/voiceMemoUtils', () => ({
  deleteVoiceMemoFile: () => {},
  voiceMemoFileExists: () => true,
}));

jest.mock('../archiveUtils', () => ({
  VALID_MOODS: new Set(['Joyful', 'Calm', 'Neutral', 'Anxious', 'Sad', 'Angry']),
  generateTimestamp: () => '2026-04-22T10-00-00',
  normalizeOptionalText: (value: string | null | undefined) => {
    const trimmed = value?.trim();
    return trimmed ? trimmed : null;
  },
  assertSafeArchivePath: (path: string) => path,
  cleanupImportedFiles: (relativeUris: string[]) =>
    mockCleanupImportedFiles(relativeUris),
  writeImportedAudio: (_bytes: Uint8Array, _path: string) => ({
    type: 'AUDIO',
    uri: 'voice-memos/mock.m4a',
  }),
  saveZipFile: async (_zipBytes: Uint8Array, _fileName: string) => {},
  saveGeneratedZipFile: async (_file: unknown, _fileName: string) => {},
  isZipFile: (uri: string) => mockIsZipFile(uri),
  loadZipFromUri: (uri: string) => mockLoadZipFromUri(uri),
  readSafeZipBytes: (zip: unknown, path: string) => mockReadSafeZipBytes(zip, path),
  readSafeZipJson: (zip: unknown, path: string) => mockReadSafeZipJson(zip, path),
  assertZipJsonBudget: (zip: unknown, paths: readonly string[]) =>
    mockAssertZipJsonBudget(zip, paths),
  buildTagIdToNameMap: async () => new Map(),
  resolveTagIdsToTitles: (_tagIds: string, _tagMap: Map<string, string>) => [],
  getRelativeAssetFile: (_relativeUri: string) => null,
  createArchiveAssetPath: (_type: string, relativeUri: string) =>
    `media/photos/${relativeUri}`,
  assetFileExists: (_asset: unknown) => true,
  buildSubstantiveCheck: ({
    textTitle,
    textContent,
    mood,
    assets,
  }: {
    textTitle?: string | null;
    textContent?: string | null;
    mood?: string | null;
    assets?: unknown[];
  }) => Boolean(textTitle || textContent || mood || (assets?.length ?? 0) > 0),
  deriveGratitudeTitle: (
    noteText: string | null | undefined,
    prompt: string | null | undefined,
  ) => {
    const cleanPrompt = prompt?.replace(/\s+/g, ' ').trim();
    if (cleanPrompt) {
      return cleanPrompt;
    }

    const firstLine = noteText
      ?.split(/\r?\n/)
      .map((line) => line.trim())
      .find(Boolean);

    return firstLine ? firstLine.slice(0, 120) : null;
  },
  writeImportedPhoto: (bytes: Uint8Array, path: string) =>
    mockWriteImportedPhoto(bytes, path),
}));

jest.mock('../portable', () => ({
  ensurePortablePromptTitles: (
    txArg: unknown,
    portablePromptsArg: unknown,
    summaryArg: unknown,
  ) => mockEnsurePortablePromptTitles(txArg, portablePromptsArg, summaryArg),
  importPortableEntries: (
    txArg: unknown,
    portableEntriesArg: unknown,
    existingNoteIdsArg: unknown,
    tagMapArg: unknown,
    summaryArg: unknown,
    modeArg: unknown,
    zipArg: unknown,
    createdFilesArg: string[],
    sourceArg: unknown,
  ) =>
    mockImportPortableEntries(
      txArg,
      portableEntriesArg,
      existingNoteIdsArg,
      tagMapArg,
      summaryArg,
      modeArg,
      zipArg,
      createdFilesArg,
      sourceArg,
    ),
  upsertPortableTags: (txArg: unknown, portableTagsArg: unknown, summaryArg: unknown) =>
    mockUpsertPortableTags(txArg, portableTagsArg, summaryArg),
}));

jest.mock('./helpers', () => ({
  getImportTotals: (...args: Parameters<typeof mockGetImportTotals>) =>
    mockGetImportTotals(...args),
}));

jest.mock('../progress', () => ({
  reportImportProgress: jest.fn(() => {}),
}));

describe('importFromTackbokBackup', () => {
  beforeEach(() => {
    txSelectFrom.mockReset();
    txSelect.mockReset();
    mockTransaction.mockReset();
    mockIsZipFile.mockReset();
    mockLoadZipFromUri.mockReset();
    mockReadSafeZipJson.mockReset();
    mockAssertZipJsonBudget.mockReset();
    mockReadSafeZipBytes.mockReset();
    mockWriteImportedPhoto.mockReset();
    mockCleanupImportedFiles.mockReset();
    mockUpsertPortableTags.mockReset();
    mockEnsurePortablePromptTitles.mockReset();
    mockImportPortableEntries.mockReset();
    mockHydrateProfileCache.mockReset();
    mockUpdateProfileInTransaction.mockReset();
    mockUpdateProfileInTransaction.mockResolvedValue(undefined);
    mockGetImportTotals.mockReset();

    txSelect.mockImplementation(() => ({ from: txSelectFrom }));
    txSelectFrom.mockImplementation(selectFromTable);
    mockCurrentProfile = undefined;
    mockTransaction.mockImplementation(
      async (callback: (transaction: typeof tx) => Promise<void>) => callback(tx),
    );
    mockIsZipFile.mockReturnValue(true);
    mockLoadZipFromUri.mockResolvedValue({
      close: jest.fn(async () => undefined),
      isEntryDamaged: () => false,
    });
    mockReadSafeZipJson
      .mockResolvedValueOnce({ format: 'tackbok-backup', backupVersion: 1 })
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce({
        name: 'Ada',
        email: null,
        imagePath: 'media/profile.jpg',
      });
    mockReadSafeZipBytes.mockResolvedValue(new Uint8Array([1, 2, 3]));
    mockWriteImportedPhoto.mockRejectedValue(new Error('corrupt profile image'));
    mockUpsertPortableTags.mockResolvedValue(new Map());
    mockEnsurePortablePromptTitles.mockResolvedValue(new Set());
    mockImportPortableEntries.mockResolvedValue(undefined);
  });

  test('continues restoring entries when the profile image cannot be imported', async () => {
    const warnSpy = spyOn(console, 'warn').mockImplementation(() => {});

    const summary = await importFromTackbokBackup('backup.zip', 'overwrite');

    expect(summary.failedProfileAssets).toBe(1);
    expect(summary.warnings[0]).toMatchObject({
      kind: 'profile-asset',
      assetPath: 'media/profile.jpg',
    });
    expect(mockImportPortableEntries).toHaveBeenCalledTimes(1);
    expect(mockUpdateProfileInTransaction).toHaveBeenCalledWith(
      tx,
      expect.objectContaining({ displayName: 'Ada', photoUri: null }),
      expect.objectContaining({ batchId: expect.any(String) }),
    );
    expect(mockHydrateProfileCache).toHaveBeenCalledWith(
      expect.objectContaining({ profileName: 'Ada', profileImageUri: null }),
    );
    expect(mockCleanupImportedFiles).not.toHaveBeenCalled();

    warnSpy.mockRestore();
  });

  test.each([
    ['over the import cap is skipped without being read', 1, 1, 0],
    ['over the cap only when unpacked is skipped', 0, 1, 0],
    ['over the cap only as stored is skipped', 1, 0, 0],
    ['at the import cap is imported', 0, 0, 1],
  ])('a profile photo %s', async (_name, storedOver, unpackedOver, reads) => {
    const warnSpy = spyOn(console, 'warn').mockImplementation(() => {});
    const { readSafeZipBytes, MAX_IMPORT_ASSET_BYTES } =
      jest.requireActual<typeof import('../archiveUtils')>('../archiveUtils');
    const over = reads ? 0 : 1;
    const readEntryBytes = jest.fn(async (_path: string) => new Uint8Array([1, 2, 3]));
    mockLoadZipFromUri.mockResolvedValue({
      close: jest.fn(async () => undefined),
      isEntryDamaged: () => false,
      getEntryInfo: (path: string) => ({
        path,
        compressedSize: BigInt(MAX_IMPORT_ASSET_BYTES + storedOver),
        uncompressedSize: BigInt(MAX_IMPORT_ASSET_BYTES + unpackedOver),
        compressionMethod: 0,
        isEncrypted: false,
      }),
      readEntryBytes,
    } as never);
    mockReadSafeZipBytes.mockImplementation(readSafeZipBytes as never);
    mockWriteImportedPhoto.mockReset();
    mockWriteImportedPhoto.mockResolvedValue({ uri: 'photos/imported.jpg' });

    const summary = await importFromTackbokBackup('backup.zip', 'overwrite');

    expect(readEntryBytes).toHaveBeenCalledTimes(reads);
    expect(summary.failedProfileAssets).toBe(over);
    // The entries import either way.
    expect(mockImportPortableEntries).toHaveBeenCalledTimes(1);
    expect(mockUpdateProfileInTransaction).toHaveBeenCalledWith(
      tx,
      expect.objectContaining({ photoUri: over ? null : 'photos/imported.jpg' }),
      expect.anything(),
    );
    warnSpy.mockRestore();
  });

  test.each([
    ['over the cap is refused without being read', 1, 1, 0],
    ['over the cap only when unpacked is refused', 0, 1, 0],
    ['over the cap only as stored is refused', 1, 0, 0],
    ['under the cap, with the other files over it in total, is refused', 0, 0, 1],
    ['at the cap is imported', 0, 0, 0],
  ])(
    'a backup whose entries.json is %s',
    async (_name, storedOver, unpackedOver, othersOver) => {
      const warnSpy = spyOn(console, 'warn').mockImplementation(() => {});
      const {
        assertZipJsonBudget,
        readSafeZipJson,
        MAX_IMPORT_JSON_BYTES,
        ImportDataTooLargeError,
      } = jest.requireActual<typeof import('../archiveUtils')>('../archiveUtils');
      const refused = storedOver + unpackedOver + othersOver > 0;
      const json: Record<string, unknown> = {
        'manifest.json': { format: 'tackbok-backup', backupVersion: 1 },
        'data/profile.json': { name: null, email: null, imagePath: null },
      };
      // entries.json plus three 100-byte side files make exactly the cap.
      const entriesSize = MAX_IMPORT_JSON_BYTES - 300;
      const readEntryJson = jest.fn(async (path: string) => json[path] ?? []);
      const close = jest.fn(async () => undefined);
      mockLoadZipFromUri.mockResolvedValue({
        close,
        isEntryDamaged: () => false,
        getEntryInfo: (path: string) => {
          const size = (over: number) =>
            BigInt(
              path === 'data/entries.json'
                ? (over ? MAX_IMPORT_JSON_BYTES : entriesSize) + over
                : 100 + othersOver,
            );
          return {
            path,
            compressedSize: size(storedOver),
            uncompressedSize: size(unpackedOver),
            compressionMethod: 8,
            isEncrypted: false,
          };
        },
        readEntryJson,
      } as never);
      // Drop the default queued answers so the real reader runs.
      mockReadSafeZipJson.mockReset();
      mockReadSafeZipJson.mockImplementation(readSafeZipJson as never);
      mockAssertZipJsonBudget.mockImplementation(assertZipJsonBudget as never);

      const outcome = importFromTackbokBackup('backup.zip', 'overwrite');

      if (refused) {
        await expect(outcome).rejects.toBeInstanceOf(ImportDataTooLargeError);
        expect(readEntryJson).not.toHaveBeenCalledWith('data/entries.json');
        expect(mockImportPortableEntries).not.toHaveBeenCalled();
      } else {
        await outcome;
        expect(readEntryJson).toHaveBeenCalledWith('data/entries.json');
        expect(mockImportPortableEntries).toHaveBeenCalledTimes(1);
      }
      expect(close).toHaveBeenCalled();
      warnSpy.mockRestore();
    },
  );

  test('trims the imported display name', async () => {
    const warnSpy = spyOn(console, 'warn').mockImplementation(() => {});
    mockReadSafeZipJson.mockReset();
    mockReadSafeZipJson
      .mockResolvedValueOnce({ format: 'tackbok-backup', backupVersion: 1 })
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce({ name: '  Ada  ', email: null, imagePath: null });

    await importFromTackbokBackup('backup.zip', 'overwrite');

    expect(mockUpdateProfileInTransaction).toHaveBeenCalledWith(
      tx,
      expect.objectContaining({ displayName: 'Ada' }),
      expect.anything(),
    );
    expect(mockHydrateProfileCache).toHaveBeenCalledWith(
      expect.objectContaining({ profileName: 'Ada' }),
    );

    warnSpy.mockRestore();
  });

  test('skip mode keeps the current profile and only fills empty fields', async () => {
    mockWriteImportedPhoto.mockResolvedValueOnce({ uri: 'photos/imported.jpg' });
    mockCurrentProfile = {
      profile_id: 'self',
      display_name: 'Mehra',
      photo_asset_id: 'current-photo',
    };
    mockReadSafeZipJson.mockReset();
    mockReadSafeZipJson
      .mockResolvedValueOnce({ format: 'tackbok-backup', backupVersion: 1 })
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce({
        name: 'Ada',
        email: 'ada@example.com',
        imagePath: 'media/profile.jpg',
        photoAssetId: 'imported-photo',
      });

    await importFromTackbokBackup('backup.zip', 'skip');

    // An archive's email (written by older versions) is ignored.
    expect(mockUpdateProfileInTransaction).toHaveBeenCalledWith(
      tx,
      {},
      expect.anything(),
    );
    expect(mockHydrateProfileCache).toHaveBeenCalledWith({});
    expect(mockCleanupImportedFiles).toHaveBeenCalledWith(['photos/imported.jpg']);
  });

  test('skip mode fills an empty profile from the backup', async () => {
    mockWriteImportedPhoto.mockResolvedValueOnce({ uri: 'photos/imported.jpg' });
    mockCurrentProfile = {
      profile_id: 'self',
      display_name: null,
      photo_asset_id: null,
    };

    await importFromTackbokBackup('backup.zip', 'skip');

    expect(mockUpdateProfileInTransaction).toHaveBeenCalledWith(
      tx,
      {
        displayName: 'Ada',
        photoUri: 'photos/imported.jpg',
        photoAssetId: null,
      },
      expect.anything(),
    );
    expect(mockCleanupImportedFiles).not.toHaveBeenCalled();
  });

  test('rolls back the import and cleans up the copied profile image when profile persistence fails', async () => {
    const warnSpy = spyOn(console, 'warn').mockImplementation(() => {});
    mockWriteImportedPhoto.mockResolvedValueOnce({ uri: 'photos/imported.jpg' });
    mockUpdateProfileInTransaction.mockRejectedValueOnce(
      new Error('profile write failed'),
    );

    await expect(importFromTackbokBackup('backup.zip', 'overwrite')).rejects.toThrow(
      'profile write failed',
    );
    expect(mockImportPortableEntries).toHaveBeenCalledTimes(1);
    expect(mockUpdateProfileInTransaction).toHaveBeenCalled();
    expect(mockCleanupImportedFiles).toHaveBeenCalledWith(['photos/imported.jpg']);

    warnSpy.mockRestore();
  });

  test('keeps the committed profile photo when the profile cache refresh fails', async () => {
    const warnSpy = spyOn(console, 'warn').mockImplementation(() => {});
    mockWriteImportedPhoto.mockResolvedValueOnce({ uri: 'photos/imported.jpg' });
    mockHydrateProfileCache.mockImplementationOnce(() => {
      throw new Error('subscriber failed');
    });

    const summary = await importFromTackbokBackup('backup.zip', 'overwrite');

    expect(mockUpdateProfileInTransaction).toHaveBeenCalledWith(
      tx,
      expect.objectContaining({ photoUri: 'photos/imported.jpg' }),
      expect.anything(),
    );
    expect(mockCleanupImportedFiles).not.toHaveBeenCalled();
    expect(summary.warnings).toEqual([
      expect.objectContaining({ kind: 'profile-settings' }),
    ]);

    warnSpy.mockRestore();
  });

  // Jest (without VM modules) always rejects the helper's post-commit dynamic
  // import of the retained-media module, so every case here also exercises
  // that guarded failure; the listener case adds a throwing listener on top.
  test.each([
    ['a mutation listener throws', 'listener'],
    ['only the retained-media module import fails', 'module'],
  ] as const)(
    'keeps the committed import and its photo when %s after commit',
    async (_label, failure) => {
      const warnSpy = spyOn(console, 'warn').mockImplementation(() => {});
      mockWriteImportedPhoto.mockResolvedValueOnce({ uri: 'photos/imported.jpg' });
      let committed = false;
      mockTransaction.mockImplementationOnce(async (callback) => {
        await callback(tx);
        committed = true;
      });
      const subscription = addCloudSyncMutationListener(() => {
        if (failure === 'listener') throw new Error('listener failed after commit');
      });
      // A later listener (such as the sync scheduler) must still be notified.
      const laterListener = jest.fn();
      const laterSubscription = addCloudSyncMutationListener(laterListener);

      try {
        const summary = await importFromTackbokBackup('backup.zip', 'overwrite');

        expect(committed).toBe(true);
        expect(mockHydrateProfileCache).toHaveBeenCalledWith(
          expect.objectContaining({ profileImageUri: 'photos/imported.jpg' }),
        );
        expect(mockCleanupImportedFiles).not.toHaveBeenCalled();
        expect(summary.warnings).toEqual([]);
        expect(laterListener).toHaveBeenCalled();
      } finally {
        subscription.remove();
        laterSubscription.remove();
        warnSpy.mockRestore();
      }
    },
  );
});
