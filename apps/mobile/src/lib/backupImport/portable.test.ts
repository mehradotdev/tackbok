import type { ZipEntryInfo, ZipReader } from '~/lib/zip';
import { AssetType, type Asset } from '~/types';
import {
  buildGratitudeAppPortablePayload,
  ensurePortablePromptTitles,
  importPortableEntries,
  upsertPortableTags,
  tagsForHistoryRestore,
} from './portable';
import { createBackupImportSummary } from './summary';

const spyOn = jest.spyOn;

const mockReadSafeZipBytes = jest.fn(
  async (_zip: ZipReader, _path: string) => new Uint8Array(),
);
const mockWriteImportedPhoto = jest.fn(
  async (_bytes: Uint8Array, _path: string): Promise<Asset> => ({
    type: AssetType.IMAGE,
    uri: 'photos/imported.jpg',
    width: 10,
    height: 10,
  }),
);
const mockWriteImportedAudio = jest.fn((_bytes: Uint8Array, _path: string): Asset => ({
  type: AssetType.AUDIO,
  uri: 'voice-memos/imported.m4a',
}));
const mockCleanupImportedFiles = jest.fn((_relativeUris: string[]): void => {});
const mockCreatePromptInTransaction = jest.fn(
  async (..._args: unknown[]) => 'prompt-derived',
);

jest.mock('~/db', () => ({
  db: {},
  customPrompts: {},
  entries: { note_id: 'note_id' },
  tags: {},
}));

jest.mock('~/lib/cloudSync/storage/repositories', () => ({
  upsertEntryInTransaction: async (tx: any, entry: unknown) =>
    tx.insert({}).values(entry).onConflictDoUpdate({}),
  // The repository derives the ID from the title (cloud sync v2).
  createTagInTransaction: async (tx: any, title: string) => {
    const tagId = `tag-${title.toLowerCase()}`;
    await tx.insert({}).values({ tag_id: tagId, title });
    return tagId;
  },
  createPromptInTransaction: (...args: unknown[]) =>
    mockCreatePromptInTransaction(...args),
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

// Keep these mocks inline: the portable import tests need extra file APIs such as
// open().readBytesSync() that are more specific than the shared manual mocks.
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

jest.mock('./archiveUtils', () => ({
  VALID_MOODS: new Set(['Joyful', 'Calm', 'Neutral', 'Anxious', 'Sad', 'Angry']),
  generateTimestamp: () => '2026-04-22T10-00-00',
  normalizeOptionalText: (value: string | null | undefined) => {
    const trimmed = value?.trim();
    return trimmed ? trimmed : null;
  },
  assertSafeArchivePath: (path: string) => path,
  assertZipJsonBudget: () => {},
  buildSubstantiveCheck: ({
    textTitle,
    textContent,
    mood,
    assets,
  }: {
    textTitle?: string | null;
    textContent?: string | null;
    mood?: string | null;
    assets?: Asset[];
  }) => Boolean(textTitle || textContent || mood || (assets?.length ?? 0) > 0),
  cleanupImportedFiles: (relativeUris: string[]) =>
    mockCleanupImportedFiles(relativeUris),
  writeImportedPhoto: (bytes: Uint8Array, path: string) =>
    mockWriteImportedPhoto(bytes, path),
  writeImportedAudio: (bytes: Uint8Array, path: string) =>
    mockWriteImportedAudio(bytes, path),
  saveZipFile: async (_zipBytes: Uint8Array, _fileName: string) => {},
  saveGeneratedZipFile: async (_file: unknown, _fileName: string) => {},
  readSafeZipJson: <T>(zip: ZipReader, path: string) => zip.readEntryJson<T>(path),
  readSafeZipBytes: (zip: ZipReader, path: string) => mockReadSafeZipBytes(zip, path),
  loadZipFromUri: async (_uri: string) => mockCreateFakeStreamingZipArchive({}),
  isZipFile: (_uri: string) => true,
  buildTagIdToNameMap: async () => new Map(),
  resolveTagIdsToTitles: (_tagIds: string, _tagMap: Map<string, string>) => [],
  getRelativeAssetFile: (_relativeUri: string) => null,
  createArchiveAssetPath: (_type: string, relativeUri: string) =>
    `media/photos/${relativeUri}`,
  assetFileExists: (_asset: unknown) => true,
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
}));

function mockCreateFakeStreamingZipArchive(
  entries: Record<string, string | Uint8Array>,
): ZipReader {
  const byteEntries = new Map(
    Object.entries(entries).map(([path, value]) => [
      path,
      typeof value === 'string' ? new TextEncoder().encode(value) : value,
    ]),
  );

  return {
    listEntries(): readonly ZipEntryInfo[] {
      return Array.from(byteEntries.entries()).map(([path, value]) => ({
        path,
        compressedSize: BigInt(value.length),
        uncompressedSize: BigInt(value.length),
        compressionMethod: 0,
        isEncrypted: false,
      }));
    },
    hasEntry(path: string): boolean {
      return byteEntries.has(path);
    },
    getEntryInfo(path: string): ZipEntryInfo | null {
      const value = byteEntries.get(path);
      if (!value) {
        return null;
      }

      return {
        path,
        compressedSize: BigInt(value.length),
        uncompressedSize: BigInt(value.length),
        compressionMethod: 0,
        isEncrypted: false,
      };
    },
    async readEntryBytes(path: string): Promise<Uint8Array> {
      const value = byteEntries.get(path);
      if (!value) {
        throw new Error(`Missing entry: ${path}`);
      }

      return value.slice();
    },
    async readEntryText(path: string): Promise<string> {
      const value = byteEntries.get(path);
      if (!value) {
        throw new Error(`Missing entry: ${path}`);
      }

      return new TextDecoder().decode(value);
    },
    async readEntryJson<T>(path: string): Promise<T> {
      return JSON.parse(await this.readEntryText(path)) as T;
    },
    isEntryDamaged: () => false,
    async close(): Promise<void> {},
  };
}

function createTransactionMock() {
  const limit = jest.fn(async (_count?: number): Promise<{ note_id: string }[]> => []);
  const where = jest.fn(() => ({ limit }));
  const from = jest.fn(() => ({ where, limit }));
  const select = jest.fn(() => ({ from }));
  const onConflictDoUpdate = jest.fn(async (_value: unknown): Promise<void> => {});
  const values = jest.fn(() => ({ onConflictDoUpdate }));
  const insert = jest.fn(() => ({ values }));

  return {
    tx: { insert, select },
    insert,
    select,
    from,
    where,
    limit,
    values,
    onConflictDoUpdate,
  };
}

beforeEach(() => {
  mockReadSafeZipBytes.mockReset();
  mockWriteImportedPhoto.mockReset();
  mockWriteImportedAudio.mockReset();
  mockCleanupImportedFiles.mockReset();
  mockCreatePromptInTransaction.mockReset();
});

describe('buildGratitudeAppPortablePayload', () => {
  test('resolves Gratitude media entries by basename when the zip has a parent folder', async () => {
    const zip = mockCreateFakeStreamingZipArchive({
      'gratitudeEntries.json': JSON.stringify([
        {
          noteId: 'entry-1',
          noteText: 'hello',
          createdOn: 1,
          updatedOn: 2,
          prompt: null,
          imagePath: null,
        },
      ]),
      'gratitudeAssets.json': JSON.stringify([
        {
          entityId: 'entry-1',
          assetType: 'image',
          assetPath: 'photo-1.jpg',
        },
      ]),
      'gratitudePrompts.json': JSON.stringify([]),
      'journalTags.json': JSON.stringify([]),
      'journalRecordings.json': JSON.stringify([
        {
          noteId: 'entry-1',
          recordingPath: 'memo-1.mp3',
        },
      ]),
      'gratitudeConfig.json': JSON.stringify([{}]),
      'backup-2026/gratitudeImages/photo-1.jpg': new Uint8Array([1, 2, 3]),
      'backup-2026/journalRecordingsFolder/memo-1.mp3': new Uint8Array([4, 5, 6]),
    });

    const payload = await buildGratitudeAppPortablePayload(zip);

    expect(payload.portableEntries).toHaveLength(1);
    expect(payload.portableEntries[0]?.assets).toEqual([
      {
        type: AssetType.IMAGE,
        path: 'backup-2026/gratitudeImages/photo-1.jpg',
      },
      {
        type: AssetType.AUDIO,
        path: 'backup-2026/journalRecordingsFolder/memo-1.mp3',
      },
    ]);
  });
});

describe('importPortableEntries', () => {
  let warnSpy: ReturnType<typeof spyOn> | undefined;

  afterEach(() => {
    warnSpy?.mockRestore();
    warnSpy = undefined;
  });

  test('resolves each imported tag independently across stable-id and title fallback', async () => {
    const { tx, values } = createTransactionMock();
    const summary = createBackupImportSummary();
    await importPortableEntries(
      tx as never,
      [
        {
          noteId: 'entry-mixed-tags',
          textTitle: null,
          textContent: 'Body',
          mood: null,
          tagIds: ['portable-a', 'portable-b'],
          tagTitles: ['A', 'B'],
          createdAt: 1,
          updatedAt: 2,
          assets: [],
        },
      ],
      new Set(),
      new Map([
        ['id:portable-a', 'local-a'],
        ['b', 'local-b'],
      ]),
      summary,
      'overwrite',
      mockCreateFakeStreamingZipArchive({}),
      [],
      'tackbok',
    );

    expect(values).toHaveBeenCalledWith(
      expect.objectContaining({ tags: 'local-a,local-b' }),
    );
  });

  test('continues importing textual entries when a media asset fails', async () => {
    warnSpy = spyOn(console, 'warn').mockImplementation(() => {});
    const { tx, insert, values } = createTransactionMock();
    const summary = createBackupImportSummary();
    const createdFiles: string[] = [];

    mockReadSafeZipBytes.mockRejectedValueOnce(
      new Error('Missing entry: media/photos/photo-1.jpg'),
    );

    await importPortableEntries(
      tx as never,
      [
        {
          noteId: 'entry-1',
          textTitle: 'Title',
          textContent: 'Body',
          mood: null,
          tagTitles: [],
          createdAt: 1,
          updatedAt: 2,
          assets: [{ type: AssetType.IMAGE, path: 'media/photos/photo-1.jpg' }],
        },
      ],
      new Set(),
      new Map(),
      summary,
      'overwrite',
      mockCreateFakeStreamingZipArchive({}),
      createdFiles,
      'tackbok',
    );

    expect(insert).toHaveBeenCalledTimes(1);
    expect(values).toHaveBeenCalledWith(
      expect.objectContaining({
        note_id: 'entry-1',
        text_title: 'Title',
        text_content: 'Body',
        assets: null,
      }),
    );
    expect(summary.importedEntries).toBe(1);
    expect(summary.failedAssets).toBe(1);
    expect(summary.failedEntries).toBe(0);
    expect(summary.warnings[0]).toMatchObject({
      kind: 'entry-asset',
      noteId: 'entry-1',
      assetPath: 'media/photos/photo-1.jpg',
    });
    expect(createdFiles).toEqual([]);
  });

  test('skips a file over the import cap without reading it, and imports the rest', async () => {
    warnSpy = spyOn(console, 'warn').mockImplementation(() => {});
    const { readSafeZipBytes, MAX_IMPORT_ASSET_BYTES } =
      jest.requireActual<typeof import('./archiveUtils')>('./archiveUtils');
    mockReadSafeZipBytes.mockImplementation(readSafeZipBytes as never);
    mockWriteImportedPhoto.mockResolvedValue({
      type: AssetType.IMAGE,
      uri: 'photos/small.jpg',
      width: 1,
      height: 1,
    });
    mockWriteImportedAudio.mockReturnValue({
      type: AssetType.AUDIO,
      uri: 'voice-memos/long.m4a',
    });
    const zip = mockCreateFakeStreamingZipArchive({
      'media/photos/huge.jpg': new Uint8Array([1]),
      'media/photos/small.jpg': new Uint8Array([2]),
      'media/voice/long.m4a': new Uint8Array([3]),
    });
    // The sizes the ZIP declares: one file just over the cap, one at it.
    const declared: Record<string, number> = {
      'media/photos/huge.jpg': MAX_IMPORT_ASSET_BYTES + 1,
      'media/voice/long.m4a': MAX_IMPORT_ASSET_BYTES,
    };
    const getEntryInfo = zip.getEntryInfo.bind(zip);
    zip.getEntryInfo = (path) => {
      const info = getEntryInfo(path);
      return info && declared[path] !== undefined
        ? {
            ...info,
            uncompressedSize: BigInt(declared[path]),
            compressedSize: BigInt(declared[path]),
          }
        : info;
    };
    const readEntryBytes = jest.spyOn(zip, 'readEntryBytes');
    const { tx, values } = createTransactionMock();
    const summary = createBackupImportSummary();

    await importPortableEntries(
      tx as never,
      [
        {
          noteId: 'entry-big',
          textTitle: 'Title',
          textContent: 'Body',
          mood: null,
          tagTitles: [],
          createdAt: 1,
          updatedAt: 2,
          assets: [
            { type: AssetType.IMAGE, path: 'media/photos/huge.jpg' },
            { type: AssetType.IMAGE, path: 'media/photos/small.jpg' },
            { type: AssetType.AUDIO, path: 'media/voice/long.m4a' },
          ],
        },
      ],
      new Set(),
      new Map(),
      summary,
      'overwrite',
      zip,
      [],
      'tackbok',
    );

    // The large file is never read into memory.
    expect(readEntryBytes.mock.calls.map(([path]) => path)).toEqual([
      'media/photos/small.jpg',
      'media/voice/long.m4a',
    ]);
    expect(summary.importedEntries).toBe(1);
    expect(summary.importedPhotos).toBe(1);
    expect(summary.importedAudio).toBe(1);
    expect(summary.failedAssets).toBe(1);
    expect(summary.failedEntries).toBe(0);
    expect(summary.warnings[0]).toMatchObject({
      kind: 'entry-asset',
      noteId: 'entry-big',
      assetPath: 'media/photos/huge.jpg',
    });
    const written = (values.mock.calls as unknown[][])[0][0] as {
      assets: { uri: string }[];
    };
    expect(written.assets.map((asset) => asset.uri)).toEqual([
      'photos/small.jpg',
      'voice-memos/long.m4a',
    ]);
  });

  test('marks asset-only entries as failed when every media asset fails', async () => {
    warnSpy = spyOn(console, 'warn').mockImplementation(() => {});
    const { tx, insert } = createTransactionMock();
    const summary = createBackupImportSummary();

    mockReadSafeZipBytes.mockRejectedValueOnce(
      new Error('Missing entry: media/photos/photo-2.jpg'),
    );

    await importPortableEntries(
      tx as never,
      [
        {
          noteId: 'entry-2',
          textTitle: null,
          textContent: null,
          mood: null,
          tagTitles: [],
          createdAt: 1,
          updatedAt: 2,
          assets: [{ type: AssetType.IMAGE, path: 'media/photos/photo-2.jpg' }],
        },
      ],
      new Set(),
      new Map(),
      summary,
      'overwrite',
      mockCreateFakeStreamingZipArchive({}),
      [],
      'tackbok',
    );

    expect(insert).not.toHaveBeenCalled();
    expect(summary.importedEntries).toBe(0);
    expect(summary.failedAssets).toBe(1);
    expect(summary.failedEntries).toBe(1);
    expect(summary.warnings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: 'entry-asset', noteId: 'entry-2' }),
        expect.objectContaining({ kind: 'entry-skipped', noteId: 'entry-2' }),
      ]),
    );
  });

  test('cleans up written entry files when the database write fails', async () => {
    const { tx, onConflictDoUpdate } = createTransactionMock();
    const summary = createBackupImportSummary();

    mockReadSafeZipBytes.mockResolvedValueOnce(new Uint8Array([1, 2, 3]));
    mockWriteImportedPhoto.mockResolvedValueOnce({
      type: AssetType.IMAGE,
      uri: 'photos/photo-3.jpg',
      width: 12,
      height: 24,
    });
    onConflictDoUpdate.mockRejectedValueOnce(new Error('database write failed'));

    await expect(
      importPortableEntries(
        tx as never,
        [
          {
            noteId: 'entry-3',
            textTitle: null,
            textContent: 'Body',
            mood: null,
            tagTitles: [],
            createdAt: 1,
            updatedAt: 2,
            assets: [{ type: AssetType.IMAGE, path: 'media/photos/photo-3.jpg' }],
          },
        ],
        new Set(),
        new Map(),
        summary,
        'overwrite',
        mockCreateFakeStreamingZipArchive({}),
        [],
        'tackbok',
      ),
    ).rejects.toThrow('database write failed');

    expect(mockCleanupImportedFiles).toHaveBeenCalledWith(['photos/photo-3.jpg']);
  });
});

describe('upsertPortableTags', () => {
  test('reuses existing tags when portable titles normalize to the same key', async () => {
    const existingTagId = 'existing-tag-id';
    const insertedValues = jest.fn(async (_value: unknown): Promise<void> => {});
    const tx = {
      select: () => ({
        from: async () => [{ tag_id: existingTagId, title: 'Work,Focus' }],
      }),
      insert: () => ({
        values: insertedValues,
      }),
    };
    const summary = createBackupImportSummary();

    const tagMap = await upsertPortableTags(
      tx as never,
      [{ title: 'Work|Focus', createdAt: 1, updatedAt: 2 }],
      summary,
    );

    expect(insertedValues).not.toHaveBeenCalled();
    expect(tagMap.get('work focus')).toBe(existingTagId);
    expect(summary.importedTags).toBe(0);
  });

  test('maps a title-deduped portable id and remaps a colliding local id', async () => {
    const insertedValues = jest.fn(async (_value: unknown): Promise<void> => {});
    const tx = {
      select: () => ({
        from: async () => [
          { tag_id: 'local-family', title: 'Family' },
          { tag_id: 'portable-collision', title: 'Local only' },
        ],
      }),
      insert: () => ({ values: insertedValues }),
    };
    const summary = createBackupImportSummary();
    const tagMap = await upsertPortableTags(
      tx as never,
      [
        {
          tagId: 'portable-family',
          title: 'Family',
          createdAt: 1,
          updatedAt: 2,
        },
        {
          tagId: 'portable-collision',
          title: 'Imported distinct',
          createdAt: 3,
          updatedAt: 4,
        },
      ],
      summary,
    );

    expect(tagMap.get('id:portable-family')).toBe('local-family');
    // The archive's ID maps to the new tag's title-derived ID.
    expect(tagMap.get('id:portable-collision')).toBe('tag-imported distinct');
    expect(tagMap.get('imported distinct')).toBe(tagMap.get('id:portable-collision'));
    expect(summary.importedTags).toBe(1);
  });
});

describe('ensurePortablePromptTitles', () => {
  test('creates a prompt by title, whatever ID the archive gave it', async () => {
    const tx = {
      select: () => ({
        from: async () => [
          { prompt_id: 'prompt-collision', title: 'Different local prompt' },
        ],
      }),
    };
    const summary = createBackupImportSummary();
    await ensurePortablePromptTitles(
      tx as never,
      [
        {
          promptId: 'prompt-collision',
          title: 'Imported prompt',
          createdAt: 11,
          updatedAt: 22,
        },
      ],
      summary,
    );

    expect(mockCreatePromptInTransaction).toHaveBeenCalledTimes(1);
    const args = mockCreatePromptInTransaction.mock.calls[0] as unknown[];
    // No archive ID is passed: the repository derives one from the title.
    expect(args).toHaveLength(3);
    expect(args[1]).toBe('Imported prompt');
    expect(args[2]).toMatchObject({ now: 22, createdAt: 11 });
    expect(summary.importedPrompts).toBe(1);
  });
});

describe('tagsForHistoryRestore', () => {
  const entry = (noteId: string, tagIds: string[], tagTitles: string[]) => ({
    noteId,
    textTitle: null,
    textContent: 'Text',
    mood: null,
    tagIds,
    tagTitles,
    createdAt: 1,
    updatedAt: 1,
    assets: [],
  });
  const tag = (tagId: string, title: string) => ({
    tagId,
    title,
    createdAt: 1,
    updatedAt: 1,
  });
  const tags = [
    tag('t-family', 'Family'),
    tag('t-work', 'Work'),
    tag('t-spare', 'Spare'),
  ];
  const entries = [
    entry('kept', ['t-family'], ['Family']),
    entry('back', ['t-work'], ['work ']),
  ];

  it('keeps only the tags of entries the restore writes', () => {
    const existing = new Set(['kept']);
    expect(
      tagsForHistoryRestore(entries, tags, existing, 'skip').map((t) => t.tagId),
    ).toEqual(['t-work']);
    expect(
      tagsForHistoryRestore(entries, tags, existing, 'overwrite').map((t) => t.tagId),
    ).toEqual(['t-family', 't-work']);
  });

  it('matches a tag by its title when the entry carries no ID for it', () => {
    expect(
      tagsForHistoryRestore([entry('e', [], ['FAMILY'])], tags, new Set(), 'skip').map(
        (t) => t.tagId,
      ),
    ).toEqual(['t-family']);
  });
});
