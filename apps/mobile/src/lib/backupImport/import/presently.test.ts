import * as ReactNativeMock from 'react-native';
import { ImportDataTooLargeError, MAX_IMPORT_JSON_BYTES } from '../archiveUtils';
import { importFromPresentlyCSV, pickPresentlyImportFile } from './presently';

const mockFileText = jest.fn(async () => '');
let mockFileSize = 0;
const mockGetDocumentAsync = jest.fn(async () => ({ canceled: true }));
const mockLimit = jest.fn(async () => []);
const mockWhere = jest.fn(() => ({ limit: mockLimit }));
const mockFrom = jest.fn(() => ({ where: mockWhere }));
const mockSelect = jest.fn(() => ({ from: mockFrom }));
const mockValues = jest.fn(async () => undefined);
const mockInsert = jest.fn(() => ({ values: mockValues }));
const mockTransaction = jest.fn(
  async (
    callback: (tx: {
      select: typeof mockSelect;
      insert: typeof mockInsert;
    }) => Promise<void>,
  ) =>
    callback({
      select: mockSelect,
      insert: mockInsert,
    }),
);
const mockRandomUUID = jest.fn(() => 'generated-note-id');
const mockReportImportProgress = jest.fn(() => {});

jest.mock('expo-document-picker', () => ({
  getDocumentAsync: (...args: Parameters<typeof mockGetDocumentAsync>) =>
    mockGetDocumentAsync(...args),
}));

jest.mock('react-native');

jest.mock('expo-file-system', () => ({
  File: class MockFile {
    size = mockFileSize;
    text() {
      return mockFileText();
    }
  },
}));

// Native-backed modules the import's shared limits load.
jest.mock('~/lib/photoUtils', () => ({ deletePhotoFile: () => {} }));
jest.mock('~/lib/voiceMemoUtils', () => ({ deleteVoiceMemoFile: () => {} }));

jest.mock('drizzle-orm', () => ({
  and: (...conditions: unknown[]) => ({ type: 'and', conditions }),
  eq: (left: unknown, right: unknown) => ({ type: 'eq', left, right }),
}));

jest.mock('~/db', () => ({
  db: {
    transaction: (callback: Parameters<typeof mockTransaction>[0]) =>
      mockTransaction(callback),
  },
  entries: {
    note_id: 'note_id',
    created_at: 'created_at',
    text_content: 'text_content',
  },
}));

jest.mock('expo-crypto', () => ({
  randomUUID: () => mockRandomUUID(),
}));

jest.mock('~/lib/cloudSync/storage/repositories', () => ({
  runInCloudSyncTransaction: (callback: Parameters<typeof mockTransaction>[0]) =>
    mockTransaction(callback),
  upsertEntryInTransaction: async (tx: any, entry: unknown) =>
    tx.insert({}).values(entry),
}));

jest.mock('../progress', () => ({
  reportImportProgress: (...args: Parameters<typeof mockReportImportProgress>) =>
    mockReportImportProgress(...args),
}));

const { __mockReactNativeState } = ReactNativeMock as typeof ReactNativeMock & {
  __mockReactNativeState: {
    Platform: {
      OS: string;
    };
  };
};

describe('importFromPresentlyCSV', () => {
  beforeEach(() => {
    __mockReactNativeState.Platform.OS = 'ios';
    mockGetDocumentAsync.mockReset();
    mockGetDocumentAsync.mockResolvedValue({ canceled: true });
    mockFileText.mockReset();
    mockFileSize = 0;
    mockSelect.mockClear();
    mockFrom.mockClear();
    mockWhere.mockClear();
    mockLimit.mockReset();
    mockValues.mockReset();
    mockInsert.mockClear();
    mockTransaction.mockClear();
    mockRandomUUID.mockReset();
    mockReportImportProgress.mockReset();

    mockLimit.mockImplementation(async () => []);
    mockValues.mockImplementation(async () => undefined);
    mockRandomUUID.mockImplementation(() => 'generated-note-id');
  });

  test('uses an unrestricted picker filter on android', async () => {
    __mockReactNativeState.Platform.OS = 'android';

    await expect(pickPresentlyImportFile()).resolves.toBeNull();

    expect(mockGetDocumentAsync).toHaveBeenCalledWith({
      type: '*/*',
      copyToCacheDirectory: true,
    });
  });

  test('keeps the csv-focused picker filter on ios', async () => {
    await expect(pickPresentlyImportFile()).resolves.toBeNull();

    expect(mockGetDocumentAsync).toHaveBeenCalledWith({
      type: ['text/csv', 'text/comma-separated-values', 'application/csv'],
      copyToCacheDirectory: true,
    });
  });

  test('imports rows separated by bare CR line terminators', async () => {
    mockFileText.mockResolvedValue(
      'entryDate,entryContent\r2024-01-01,First entry\r2024-01-02,Second entry',
    );

    const summary = await importFromPresentlyCSV('/tmp/presently.csv');

    expect(summary.importedEntries).toBe(2);
    expect(summary.skippedEntries).toBe(0);
    expect(mockValues).toHaveBeenCalledTimes(2);
    expect(mockValues).toHaveBeenNthCalledWith(1, {
      note_id: 'generated-note-id',
      text_content: 'First entry',
      tags: '',
      created_at: new Date('2024-01-01T00:00:00').getTime(),
      updated_at: expect.any(Number),
    });
    expect(mockValues).toHaveBeenNthCalledWith(2, {
      note_id: 'generated-note-id',
      text_content: 'Second entry',
      tags: '',
      created_at: new Date('2024-01-02T00:00:00').getTime(),
      updated_at: expect.any(Number),
    });
  });

  test('refuses a file over the import limit without reading it', async () => {
    mockFileSize = MAX_IMPORT_JSON_BYTES + 1;

    await expect(importFromPresentlyCSV('/tmp/presently.csv')).rejects.toBeInstanceOf(
      ImportDataTooLargeError,
    );
    expect(mockFileText).not.toHaveBeenCalled();
  });

  test('skips impossible calendar dates instead of rolling them over', async () => {
    mockFileText.mockResolvedValue(
      [
        'entryDate,entryContent',
        '2025-02-30,Invalid February date',
        '2025-13-45,Invalid month and day',
        '2025-02-29,Invalid non-leap day',
        '2024-02-29,Valid leap day',
      ].join('\n'),
    );

    const summary = await importFromPresentlyCSV('/tmp/presently.csv');

    expect(summary.importedEntries).toBe(1);
    expect(summary.skippedEntries).toBe(0);
    expect(mockValues).toHaveBeenCalledTimes(1);
    expect(mockValues).toHaveBeenCalledWith({
      note_id: 'generated-note-id',
      text_content: 'Valid leap day',
      tags: '',
      created_at: new Date(2024, 1, 29).getTime(),
      updated_at: expect.any(Number),
    });
    expect(mockSelect).toHaveBeenCalledTimes(1);
  });
});
