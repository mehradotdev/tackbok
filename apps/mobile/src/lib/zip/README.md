# ZIP module

Our own ZIP and gzip code, used for backup files and cloud-sync snapshots. We keep
it because backups can be large: it reads and writes files piece by piece,
supports ZIP64, and needs no third-party ZIP package. App code imports from
`~/lib/zip`.

## What it supports

- ZIP and ZIP64, reading and writing
- Stored and DEFLATE-compressed entries
- UTF-8 file names, with CP437 when reading older archives
- One bounded gzip member in memory: `encodeGzip` and `decodeGzipBounded`

Not supported: encryption, multi-disk archives, other compression methods, archives
with more than 500,000 files, and gzip files with several members.

## Using it

Reading loads the file list first and an entry's contents only on request:

```ts
import { createExpoZipReaderSource, openZipReader } from '~/lib/zip';

const zip = await openZipReader(createExpoZipReaderSource(fileUri));
const manifest = await zip.readEntryJson<{ format: string }>('manifest.json');
const photo = await zip.readEntryBytes('backup-media/photos/image-1.jpg');
if (zip.isEntryDamaged('backup-media/photos/image-1.jpg')) {
  // The checksum did not match. The bytes are still returned; you decide.
}
await zip.close();
```

Each requested entry is unpacked whole in memory, so check
`getEntryInfo(path).uncompressedSize` before reading a file you do not trust. To
look for files by name or folder, use `createZipEntryLookup`.

Writing goes straight to disk and replaces an existing file:

```ts
import { File, Paths } from 'expo-file-system';
import { createExpoZipWriter } from '~/lib/zip';

const zip = createExpoZipWriter(new File(Paths.cache, 'backup.zip'));
await zip.addText('manifest.json', JSON.stringify({ format: 'demo' }));
await zip.addFile('media/photo.jpg', sourcePhotoFile);
await zip.close();
```

- `addFile` and `addStored` copy in chunks without compressing. Use them for photos
  and audio.
- `addText` and `addBytes` hold the entry in memory. Above 256 KiB they compress it in
  pieces with pauses, so the app keeps responding. File types that are already
  compressed are stored as they are (`compression-policy.ts`).

## In-memory helpers (tests only)

`parseZipArchive` and the `readZipEntry*` functions (`~/lib/zip/reader/memory-reader`)
and `createMemoryZipWriter` (`~/lib/zip/writer/memory-writer`) hold the whole archive
in memory, with a limit of about 2 GiB. They are for tests and fixtures, and
`~/lib/zip` leaves them out on purpose so that app code does not use them.

## Layers

| Folder           | What it is                                                             |
| ---------------- | ---------------------------------------------------------------------- |
| `core/`          | ZIP structures, DEFLATE, CRC-32 and gzip. No Expo and no higher layers |
| `reader/`        | Reading. May use `core/`                                               |
| `writer/`        | Writing. May use `core/`                                               |
| `adapters/expo/` | Connects both to Expo files. The only folder that may import Expo      |
| `shared/`        | Small byte, text and error helpers                                     |

The DEFLATE code is derived from UZIP.js (MIT). Its licence notice is at the top of
`core/deflate-codec.ts` and must stay there.
