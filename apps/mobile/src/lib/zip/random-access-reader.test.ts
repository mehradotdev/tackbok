import { readUint, readUshort, writeUint, writeUshort, writeUint64 } from './core';
import {
  addCentralDirectoryDigitalSignature,
  addCentralDirectoryZip64Extra,
  buildZip,
  createMemoryZipReaderSource,
  addZip64EndOfCentralDirectory,
  findEndOfCentralDirectoryOffset,
  findZip64EndOfCentralDirectoryOffset,
} from './test-utils';
import { createExpoZipReaderSource } from './adapters/expo/random-access-reader';
import { openZipReader } from './reader/random-access-reader';

const textEncoder = new TextEncoder();

describe('openZipReader', () => {
  test('reads entries without materializing the whole archive', async () => {
    const bytes = await buildZip(
      {
        'manifest.json': textEncoder.encode('{"ok":true}'),
        'assets/big.bin': new Uint8Array(150_000).fill(7),
      },
      true,
    );
    const reads: number[] = [];
    const reader = {
      ...createMemoryZipReaderSource(bytes),
      async read(offset: bigint, length: number): Promise<Uint8Array> {
        reads.push(length);
        return bytes.subarray(Number(offset), Number(offset) + length).slice();
      },
    };

    const archive = await openZipReader(reader);
    const bytesReadDuringOpen = reads.reduce((sum, value) => sum + value, 0);

    expect(archive.hasEntry('manifest.json')).toBe(true);
    expect(bytesReadDuringOpen).toBeLessThan(bytes.length);

    const manifest = await archive.readEntryJson<{ ok: boolean }>('manifest.json');
    const totalBytesRead = reads.reduce((sum, value) => sum + value, 0);

    expect(manifest).toEqual({ ok: true });
    expect(totalBytesRead).toBeLessThan(bytes.length);
  });

  test('reads UTF-8 filenames with emoji and non-BMP code points', async () => {
    const unicodePath = 'notes/emoji-😀/music-𠮷-🧪.txt';
    const bytes = await buildZip(
      { [unicodePath]: textEncoder.encode('unicode-ok') },
      true,
    );

    const archive = await openZipReader(createMemoryZipReaderSource(bytes));

    await expect(archive.readEntryText(unicodePath)).resolves.toBe('unicode-ok');
  });

  test('supports ZIP64 EOCD metadata', async () => {
    const base = await buildZip({ 'sample.txt': textEncoder.encode('hello') }, true);
    const zip64 = addZip64EndOfCentralDirectory(base);
    const archive = await openZipReader(createMemoryZipReaderSource(zip64));

    await expect(archive.readEntryText('sample.txt')).resolves.toBe('hello');
  });

  test('rejects malformed ZIP64 EOCD records that are smaller than the minimum size', async () => {
    const base = await buildZip({ 'sample.txt': textEncoder.encode('hello') }, true);
    const zip64 = addZip64EndOfCentralDirectory(base);
    const zip64EocdOffset = findZip64EndOfCentralDirectoryOffset(zip64);

    writeUint64(zip64, zip64EocdOffset + 4, 43n);

    await expect(openZipReader(createMemoryZipReaderSource(zip64))).rejects.toThrow(
      'Invalid ZIP archive: ZIP64 end of central directory record is malformed',
    );
  });

  test('rejects classic EOCD entry count mismatches as corruption', async () => {
    const bytes = await buildZip({ 'sample.txt': textEncoder.encode('hello') }, true);
    const eocdOffset = findEndOfCentralDirectoryOffset(bytes);

    writeUshort(bytes, eocdOffset + 8, 0);
    writeUshort(bytes, eocdOffset + 10, 1);

    await expect(openZipReader(createMemoryZipReaderSource(bytes))).rejects.toThrow(
      'Invalid ZIP archive: central directory entry counts disagree (0 on-disk vs 1 total)',
    );
  });

  test('rejects stored entries whose advertised sizes do not match', async () => {
    const bytes = await buildZip({ 'sample.txt': textEncoder.encode('hello') }, true);
    const eocdOffset = findEndOfCentralDirectoryOffset(bytes);
    const centralDirectoryOffset = readUint(bytes, eocdOffset + 16);

    writeUint(bytes, centralDirectoryOffset + 24, 6);

    const archive = await openZipReader(createMemoryZipReaderSource(bytes));

    await expect(archive.readEntryText('sample.txt')).rejects.toThrow(
      'Invalid ZIP archive: stored entry has mismatched compressed and uncompressed sizes',
    );
  });

  test.each([
    ['stored', true],
    ['compressed', false],
  ])('reports a %s entry whose bytes do not match its checksum', async (_name, store) => {
    const bytes = await buildZip(
      {
        'good.txt': textEncoder.encode('good'),
        'bad.txt': textEncoder.encode('hello'),
      },
      store,
    );
    const first = readUint(bytes, findEndOfCentralDirectoryOffset(bytes) + 16);
    const second = first + 46 + 'good.txt'.length;
    writeUint(bytes, second + 16, readUint(bytes, second + 16) ^ 1);

    const archive = await openZipReader(createMemoryZipReaderSource(bytes));

    // The bytes still come back: the caller decides what to do with them.
    await expect(archive.readEntryText('good.txt')).resolves.toBe('good');
    await expect(archive.readEntryText('bad.txt')).resolves.toBe('hello');
    expect(archive.isEntryDamaged('good.txt')).toBe(false);
    expect(archive.isEntryDamaged('bad.txt')).toBe(true);
  });

  test('refuses an archive whose file index is too large, without reading it', async () => {
    const bytes = await buildZip({ 'sample.txt': textEncoder.encode('hello') }, true);
    writeUint(bytes, findEndOfCentralDirectoryOffset(bytes) + 12, 64_000_001);
    const source = createMemoryZipReaderSource(bytes);
    const read = jest.spyOn(source, 'read');

    await expect(openZipReader(source)).rejects.toThrow('too many files');
    expect(read).toHaveBeenCalledTimes(1);
  });

  test('a read still under way when the reader closes does not reopen the file', async () => {
    const bytes = await buildZip({ 'sample.txt': textEncoder.encode('hello') }, true);
    const open = jest.fn(() => ({
      offset: 0,
      readBytesSync(length: number) {
        return bytes.slice(this.offset, this.offset + length);
      },
      close: () => {},
    }));
    const archive = await openZipReader(
      createExpoZipReaderSource({ size: bytes.length, open } as never),
    );

    const reading = archive.readEntryText('sample.txt');
    await archive.close();

    await expect(reading).rejects.toThrow('already been closed');
    expect(open).toHaveBeenCalledTimes(1);
  });

  test('a checksum of 0 is taken as missing', async () => {
    const bytes = await buildZip({ 'sample.txt': textEncoder.encode('hello') }, true);
    writeUint(
      bytes,
      readUint(bytes, findEndOfCentralDirectoryOffset(bytes) + 16) + 16,
      0,
    );

    const archive = await openZipReader(createMemoryZipReaderSource(bytes));

    await expect(archive.readEntryText('sample.txt')).resolves.toBe('hello');
    expect(archive.isEntryDamaged('sample.txt')).toBe(false);
  });

  test('supports ZIP64 extra fields in central directory entries', async () => {
    const base = await buildZip({ 'sample.txt': textEncoder.encode('hello') }, true);
    const zip64 = addCentralDirectoryZip64Extra(base, {
      compressedSize: 5n,
      uncompressedSize: 5n,
      localHeaderOffset: 0n,
    });
    const archive = await openZipReader(createMemoryZipReaderSource(zip64));
    await expect(archive.readEntryText('sample.txt')).resolves.toBe('hello');

    const eocdOffset = findEndOfCentralDirectoryOffset(zip64);
    const centralDirectoryOffset = readUint(zip64, eocdOffset + 16);
    const nameLength = readUshort(zip64, centralDirectoryOffset + 28);
    writeUshort(zip64, centralDirectoryOffset + 46 + nameLength + 2, 8);
    await expect(openZipReader(createMemoryZipReaderSource(zip64))).rejects.toThrow(
      'Malformed ZIP64 extra field for central directory entry',
    );
  });

  test('accepts a digital signature after the central directory, but no other bytes', async () => {
    const bytes = addCentralDirectoryDigitalSignature(
      await buildZip({ 'sample.txt': textEncoder.encode('hello') }, true),
      new Uint8Array([0xde, 0xad, 0xbe, 0xef]),
    );
    const archive = await openZipReader(createMemoryZipReaderSource(bytes));
    await expect(archive.readEntryText('sample.txt')).resolves.toBe('hello');

    writeUint(bytes, findEndOfCentralDirectoryOffset(bytes) - 10, 0);
    await expect(openZipReader(createMemoryZipReaderSource(bytes))).rejects.toThrow(
      'Invalid ZIP archive: central directory has trailing bytes beyond declared entries',
    );
  });
});
