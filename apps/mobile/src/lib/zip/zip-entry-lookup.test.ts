import { openZipReader } from './reader/random-access-reader';
import { buildZip, createMemoryZipReaderSource } from './test-utils';
import { createZipEntryLookup } from './zip-entry-lookup';

describe('createZipEntryLookup', () => {
  test('supports reusable basename and directory lookups against ZipReader instances', async () => {
    const bytes = await buildZip({
      'backup-2026/gratitudeImages/photo-1.jpg': new Uint8Array([1, 2, 3]),
      'backup-2026/journalRecordingsFolder/memo-1.mp3': new Uint8Array([4, 5, 6]),
    });
    const archive = await openZipReader(createMemoryZipReaderSource(bytes));
    const lookup = createZipEntryLookup(archive);

    expect(lookup.hasPath('backup-2026/gratitudeImages/photo-1.jpg')).toBe(true);
    expect(lookup.findByDirectoryAndBasename('gratitudeImages', 'photo-1.jpg')).toBe(
      'backup-2026/gratitudeImages/photo-1.jpg',
    );
    expect(lookup.findByBasename('memo-1.mp3')).toBe(
      'backup-2026/journalRecordingsFolder/memo-1.mp3',
    );
  });

  test('supports nested directory paths in reusable directory lookups', async () => {
    const bytes = await buildZip({
      'backup-2026/assets/gratitudeImages/photo-1.jpg': new Uint8Array([1, 2, 3]),
      'backup-2026/assets/journalRecordingsFolder/memo-1.mp3': new Uint8Array([4, 5, 6]),
    });
    const archive = await openZipReader(createMemoryZipReaderSource(bytes));
    const lookup = createZipEntryLookup(archive);

    expect(
      lookup.findByDirectoryAndBasename('assets/gratitudeImages', 'photo-1.jpg'),
    ).toBe('backup-2026/assets/gratitudeImages/photo-1.jpg');
    expect(
      lookup.findByDirectoryAndBasename(
        'backup-2026/assets/journalRecordingsFolder',
        'memo-1.mp3',
      ),
    ).toBe('backup-2026/assets/journalRecordingsFolder/memo-1.mp3');
  });

  test('does not treat the basename as a directory segment match', async () => {
    const bytes = await buildZip({
      'backup-2026/misc/gratitudeImages': new Uint8Array([1, 2, 3]),
      'backup-2026/gratitudeImages/gratitudeImages': new Uint8Array([4, 5, 6]),
    });
    const archive = await openZipReader(createMemoryZipReaderSource(bytes));
    const lookup = createZipEntryLookup(archive);

    expect(lookup.findByDirectoryAndBasename('gratitudeImages', 'gratitudeImages')).toBe(
      'backup-2026/gratitudeImages/gratitudeImages',
    );
  });
});
