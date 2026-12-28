import { addCloudSyncMutationListener } from '~/lib/cloudSync/runtime/mutationSignal';
import { importFromGratitudeAppBackup } from './gratitudeApp';

let currentProfile: { display_name: string | null; photo_asset_id: string | null }[] = [];
const tx = {
  // The entries query is awaited as is; the profile query adds where and limit.
  select: () => ({
    from: () =>
      Object.assign(Promise.resolve([]), {
        where: () => ({ limit: async () => currentProfile }),
      }),
  }),
};
const mockTransaction = jest.fn(
  async (callback: (transaction: typeof tx) => Promise<unknown>) => callback(tx),
);
const mockUpdateProfileInTransaction = jest.fn(
  async (_tx?: unknown, _profile?: unknown) => undefined,
);
const mockSetState = jest.fn((_state: unknown) => undefined);
const mockCleanupImportedFiles = jest.fn((_relativeUris: string[]): void => {});
const mockZip = {
  close: async () => undefined,
  isEntryDamaged: jest.fn((_path: string) => false),
};
const mockReadSafeZipBytes = jest.fn(
  async (_zip: unknown, _path: string): Promise<Uint8Array> => new Uint8Array(),
);
const mockProfile = {
  name: 'Mehra' as string | null,
  imagePath: 'profile.jpg' as string | null,
};

jest.mock('expo-document-picker', () => ({}));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'uuid' }));

jest.mock('~/db', () => ({
  entries: { note_id: 'note_id' },
  userProfile: { profile_id: 'profile_id' },
  runExclusiveDbTransaction: (callback: (transaction: typeof tx) => Promise<unknown>) =>
    mockTransaction(callback),
}));

jest.mock('~/lib/settings', () => ({
  hydrateProfileCache: (state: unknown) => mockSetState(state),
  useSettingsStore: {
    getState: () => ({
      // Mirrors the store: commit the profile row, then refresh the cache.
      setProfileImageUri: async (photoUri: string | null) => {
        await mockTransaction((transaction) =>
          mockUpdateProfileInTransaction(transaction, { photoUri }),
        );
        mockSetState({ profileImageUri: photoUri });
      },
    }),
    setState: (state: unknown) => mockSetState(state),
  },
}));

// The real transaction helper runs so its commit contract is exercised.
jest.mock('~/lib/cloudSync/storage/repositories', () => ({
  ...jest.requireActual('~/lib/cloudSync/storage/repositories'),
  updateProfileInTransaction: (txArg: unknown, profile: unknown) =>
    mockUpdateProfileInTransaction(txArg, profile),
}));

// Native-backed modules the real `readSafeZipBytes` module loads.
jest.mock('~/lib/photoUtils', () => ({ deletePhotoFile: () => {} }));
jest.mock('~/lib/voiceMemoUtils', () => ({ deleteVoiceMemoFile: () => {} }));

jest.mock('../archiveUtils', () => ({
  cleanupImportedFiles: (relativeUris: string[]) =>
    mockCleanupImportedFiles(relativeUris),
  isZipFile: () => true,
  loadZipFromUri: async () => mockZip,
  readSafeZipBytes: (zip: unknown, path: string) => mockReadSafeZipBytes(zip, path),
  writeImportedPhoto: async () => ({ uri: 'photos/imported.jpg' }),
}));

jest.mock('../portable', () => ({
  buildGratitudeAppPortablePayload: async () => ({
    portableEntries: [],
    portablePrompts: [],
    portableTags: [],
    profile: mockProfile,
  }),
  ensurePortablePromptTitles: async () => new Set(),
  importPortableEntries: async () => undefined,
  upsertPortableTags: async () => new Map(),
}));

describe('importFromGratitudeAppBackup profile photo', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    currentProfile = [];
    mockProfile.name = 'Mehra';
    mockProfile.imagePath = 'profile.jpg';
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('skips a profile photo over the import cap without reading it', async () => {
    const { readSafeZipBytes, MAX_IMPORT_ASSET_BYTES } =
      jest.requireActual<typeof import('../archiveUtils')>('../archiveUtils');
    const size = BigInt(MAX_IMPORT_ASSET_BYTES + 1);
    const readEntryBytes = jest.fn(async () => new Uint8Array([1]));
    mockReadSafeZipBytes.mockImplementationOnce((_zip, path) =>
      readSafeZipBytes(
        {
          getEntryInfo: () => ({
            path,
            compressedSize: size,
            uncompressedSize: size,
            compressionMethod: 0,
            isEncrypted: false,
          }),
          readEntryBytes,
        } as never,
        path,
      ),
    );

    const summary = await importFromGratitudeAppBackup('backup.zip', 'skip');

    expect(readEntryBytes).not.toHaveBeenCalled();
    expect(summary.failedProfileAssets).toBe(1);
    expect(summary.warnings).toEqual([
      expect.objectContaining({ kind: 'profile-asset', assetPath: 'profile.jpg' }),
    ]);
    // The name still imports; no photo is written.
    expect(mockUpdateProfileInTransaction).toHaveBeenCalledWith(tx, {
      displayName: 'Mehra',
    });
    expect(mockUpdateProfileInTransaction).not.toHaveBeenCalledWith(
      tx,
      expect.objectContaining({ photoUri: expect.anything() }),
    );
  });

  it('keeps the committed profile photo when the cache refresh fails', async () => {
    mockProfile.name = null;
    mockSetState.mockImplementationOnce(() => {
      throw new Error('cache write failed');
    });

    const summary = await importFromGratitudeAppBackup('backup.zip', 'skip');

    expect(mockUpdateProfileInTransaction).toHaveBeenCalledWith(tx, {
      photoUri: 'photos/imported.jpg',
    });
    expect(mockCleanupImportedFiles).not.toHaveBeenCalled();
    expect(summary.warnings).toEqual([
      expect.objectContaining({ kind: 'profile-settings' }),
    ]);
  });

  it('keeps the committed profile photo when post-commit work fails', async () => {
    let commits = 0;
    const countingCommit = async (
      callback: (transaction: typeof tx) => Promise<unknown>,
    ) => {
      const result = await callback(tx);
      commits += 1;
      return result;
    };
    mockTransaction
      .mockImplementationOnce(countingCommit)
      .mockImplementationOnce(countingCommit);
    // The second commit is the profile photo write.
    const subscription = addCloudSyncMutationListener(() => {
      if (commits === 2) throw new Error('listener failed after commit');
    });

    try {
      const summary = await importFromGratitudeAppBackup('backup.zip', 'skip');

      expect(commits).toBe(2);
      expect(mockSetState).toHaveBeenCalledWith({
        profileImageUri: 'photos/imported.jpg',
      });
      expect(mockCleanupImportedFiles).not.toHaveBeenCalled();
      expect(summary.warnings).toEqual([]);
    } finally {
      subscription.remove();
    }
  });

  it('removes the imported photo when its profile write fails', async () => {
    mockUpdateProfileInTransaction.mockRejectedValueOnce(new Error('write failed'));

    await importFromGratitudeAppBackup('backup.zip', 'skip');

    expect(mockSetState).not.toHaveBeenCalled();
    expect(mockCleanupImportedFiles).toHaveBeenCalledWith(['photos/imported.jpg']);
  });

  it('removes the imported photo when an earlier profile setting fails', async () => {
    mockUpdateProfileInTransaction.mockRejectedValueOnce(new Error('name failed'));

    await importFromGratitudeAppBackup('backup.zip', 'skip');

    expect(mockUpdateProfileInTransaction).toHaveBeenCalledTimes(1);
    expect(mockUpdateProfileInTransaction).toHaveBeenCalledWith(tx, {
      displayName: 'Mehra',
    });
    expect(mockCleanupImportedFiles).toHaveBeenCalledWith(['photos/imported.jpg']);
  });
});

describe('importFromGratitudeAppBackup profile name', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    currentProfile = [];
    mockProfile.imagePath = null;
  });

  it('writes an explicit empty name in its own transaction', async () => {
    mockProfile.name = '  ';
    const order: string[] = [];
    // The first transaction imports entries; the second writes the profile.
    mockTransaction
      .mockImplementationOnce(async (callback) => callback(tx))
      .mockImplementationOnce(async (callback) => {
        order.push('begin');
        const result = await callback(tx);
        order.push('commit');
        return result;
      });
    mockUpdateProfileInTransaction.mockImplementationOnce(async () => {
      order.push('write');
    });

    const summary = await importFromGratitudeAppBackup('backup.zip', 'overwrite');

    expect(summary.warnings).toEqual([]);
    expect(mockUpdateProfileInTransaction).toHaveBeenCalledWith(tx, {
      displayName: null,
    });
    expect(order).toEqual(['begin', 'write', 'commit']);
    expect(mockSetState).toHaveBeenCalledWith({ profileName: null });
  });

  it('keeps the current name and photo when the settings file is damaged', async () => {
    mockProfile.name = 'Mehr#';
    mockProfile.imagePath = 'profile.jpg';
    mockZip.isEntryDamaged.mockImplementation((path) => path === 'gratitudeConfig.json');
    currentProfile = [{ display_name: 'Mehra', photo_asset_id: 'photo' }];

    try {
      const summary = await importFromGratitudeAppBackup('backup.zip', 'overwrite');

      expect(mockUpdateProfileInTransaction).not.toHaveBeenCalled();
      expect(mockCleanupImportedFiles).toHaveBeenCalledWith(['photos/imported.jpg']);
      expect(summary.warnings).toEqual([
        expect.objectContaining({ kind: 'damaged-data' }),
      ]);
    } finally {
      mockZip.isEntryDamaged.mockImplementation(() => false);
    }
  });

  it.each([
    ['skip', 'Current', 'photo', 'Backup', {}],
    ['skip', 'Current', 'photo', '  ', {}],
    ['skip', 'Current', null, 'Backup', { photoUri: 'photos/imported.jpg' }],
    ['skip', null, 'photo', 'Backup', { displayName: 'Backup' }],
    [
      'overwrite',
      'Current',
      'photo',
      'Backup',
      { displayName: 'Backup', photoUri: 'photos/imported.jpg' },
    ],
  ] as const)(
    '%s, current name %s and photo %s, backup name "%s": writes %j',
    async (mode, name, photo, backupName, written) => {
      currentProfile = [{ display_name: name, photo_asset_id: photo }];
      mockProfile.name = backupName;
      mockProfile.imagePath = 'profile.jpg';

      await importFromGratitudeAppBackup('backup.zip', mode);

      const updates = mockUpdateProfileInTransaction.mock.calls.map(
        ([, update]) => update,
      );
      expect(Object.assign({}, ...updates)).toEqual(written);
      // A photo that isn't used doesn't stay behind on the phone.
      expect(mockCleanupImportedFiles.mock.calls).toEqual(
        'photoUri' in written ? [] : [[['photos/imported.jpg']]],
      );
    },
  );

  it('leaves the profile untouched when the backup has no name', async () => {
    mockProfile.name = null;

    await importFromGratitudeAppBackup('backup.zip', 'overwrite');

    expect(mockUpdateProfileInTransaction).not.toHaveBeenCalled();
  });
});
