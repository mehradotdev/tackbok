/**
 * ZIP binary structure parsers.
 *
 * Parses central directory entries, ZIP64 extra fields, and local file headers.
 * All parser functions validate their input via assertZipRange before reading.
 */
import { readUint64, readUint, readUshort, toSafeNumber } from './byte-io';
import { readIBM, readUTF8 } from './filename-codec';
import {
  ZIP_LOCAL_FILE_HEADER_SIGNATURE,
  ZIP_CENTRAL_DIRECTORY_HEADER_SIGNATURE,
  ZIP_CENTRAL_DIRECTORY_DIGITAL_SIGNATURE,
  ZIP64_EXTRA_FIELD_ID,
  ZIP_UTF8_FLAG,
  UINT16_MAX,
  UINT32_MAX,
} from './zip-constants';
import type { ParsedLocalFileHeader, ParsedZipEntryMeta } from './types';

interface ParsedZipDirectoryEntry {
  entry: ParsedZipEntryMeta;
  nextOffset: number;
}

interface ParsedCentralDirectoryTrailer {
  nextOffset: number;
}

/**
 * Guards every binary slice before the ZIP parser reads from it.
 */
export function assertZipRange(
  data: Uint8Array,
  offset: number,
  length: number,
  context: string,
): void {
  if (offset < 0 || length < 0 || offset + length > data.length) {
    throw new Error(`Invalid ZIP archive: ${context} exceeds the archive bounds`);
  }
}

/**
 * Decodes a ZIP entry path using the archive's UTF-8 flag when available.
 */
export function decodeZipPath(
  data: Uint8Array,
  offset: number,
  length: number,
  generalPurposeFlag: number,
): string {
  const decoded =
    (generalPurposeFlag & ZIP_UTF8_FLAG) === 0
      ? readIBM(data, offset, length)
      : readUTF8(data, offset, length);

  return decoded ?? readUTF8(data, offset, length);
}

function parseZip64ExtraField(
  data: Uint8Array,
  offset: number,
  size: number,
  entry: ParsedZipEntryMeta,
): void {
  const end = offset + size;
  let zip64Offset = offset;

  const readField = (): bigint => {
    if (zip64Offset + 8 > end) {
      throw new Error('Malformed ZIP64 extra field for central directory entry');
    }

    const value = readUint64(data, zip64Offset);
    zip64Offset += 8;
    return value;
  };

  if (entry.uncompressedSize === UINT32_MAX) {
    entry.uncompressedSize = readField();
  }

  if (entry.compressedSize === UINT32_MAX) {
    entry.compressedSize = readField();
  }

  if (entry.localHeaderOffset === UINT32_MAX) {
    entry.localHeaderOffset = readField();
  }
}

function parseCentralDirectoryEntry(
  data: Uint8Array,
  offset: number,
): ParsedZipDirectoryEntry {
  assertZipRange(data, offset, 46, 'central directory entry');

  if (readUint(data, offset) !== ZIP_CENTRAL_DIRECTORY_HEADER_SIGNATURE) {
    throw new Error('Invalid ZIP archive: central directory header signature is missing');
  }

  const generalPurposeFlag = readUshort(data, offset + 8);
  const compressionMethod = readUshort(data, offset + 10);
  const crc32 = readUint(data, offset + 16);
  const compressedSize32 = readUint(data, offset + 20);
  const uncompressedSize32 = readUint(data, offset + 24);
  const nameLength = readUshort(data, offset + 28);
  const extraLength = readUshort(data, offset + 30);
  const commentLength = readUshort(data, offset + 32);
  const diskNumberStart = readUshort(data, offset + 34);
  const localHeaderOffset32 = readUint(data, offset + 42);
  const variableOffset = offset + 46;

  assertZipRange(
    data,
    variableOffset,
    nameLength + extraLength + commentLength,
    'central directory entry payload',
  );

  const path = decodeZipPath(data, variableOffset, nameLength, generalPurposeFlag);
  const extraOffset = variableOffset + nameLength;
  const entry: ParsedZipEntryMeta = {
    path,
    compressionMethod,
    generalPurposeFlag,
    crc32,
    compressedSize: BigInt(compressedSize32),
    uncompressedSize: BigInt(uncompressedSize32),
    localHeaderOffset: BigInt(localHeaderOffset32),
  };

  if (diskNumberStart !== 0 && diskNumberStart !== Number(UINT16_MAX)) {
    throw new Error('Unsupported ZIP feature: multi-disk archives are not supported');
  }

  let localExtraOffset = 0;
  while (localExtraOffset < extraLength) {
    const headerOffset = extraOffset + localExtraOffset;
    assertZipRange(data, headerOffset, 4, 'central directory extra field header');

    const id = readUshort(data, headerOffset);
    const size = readUshort(data, headerOffset + 2);
    localExtraOffset += 4;

    if (localExtraOffset + size > extraLength) {
      throw new Error('Invalid ZIP archive: central directory extra field is truncated');
    }

    if (id === ZIP64_EXTRA_FIELD_ID) {
      parseZip64ExtraField(data, extraOffset + localExtraOffset, size, entry);
    }

    localExtraOffset += size;
  }

  if (diskNumberStart === Number(UINT16_MAX)) {
    throw new Error('Unsupported ZIP feature: multi-disk archives are not supported');
  }

  if (compressedSize32 === Number(UINT32_MAX) && entry.compressedSize === UINT32_MAX) {
    throw new Error('Malformed ZIP64 extra field for central directory entry');
  }

  if (
    uncompressedSize32 === Number(UINT32_MAX) &&
    entry.uncompressedSize === UINT32_MAX
  ) {
    throw new Error('Malformed ZIP64 extra field for central directory entry');
  }

  if (
    localHeaderOffset32 === Number(UINT32_MAX) &&
    entry.localHeaderOffset === UINT32_MAX
  ) {
    throw new Error('Malformed ZIP64 extra field for central directory entry');
  }

  return {
    entry,
    nextOffset: variableOffset + nameLength + extraLength + commentLength,
  };
}

/**
 * Parses the optional central directory digital signature record that may trail
 * the declared file headers inside the central directory slice.
 */
function parseCentralDirectoryTrailer(
  data: Uint8Array,
  offset: number,
): ParsedCentralDirectoryTrailer {
  assertZipRange(data, offset, 6, 'central directory trailer');

  if (readUint(data, offset) !== ZIP_CENTRAL_DIRECTORY_DIGITAL_SIGNATURE) {
    throw new Error(
      'Invalid ZIP archive: central directory has trailing bytes beyond declared entries',
    );
  }

  const size = readUshort(data, offset + 4);
  assertZipRange(data, offset + 6, size, 'central directory digital signature payload');

  return {
    nextOffset: offset + 6 + size,
  };
}

/**
 * Parses central directory entries from a standalone central directory byte slice.
 */
export function parseZipCentralDirectoryEntries(
  data: Uint8Array,
  entryCountValue: bigint,
): ParsedZipEntryMeta[] {
  const entryCount = toSafeNumber(entryCountValue, 'ZIP entry count');

  let offset = 0;
  const entries: ParsedZipEntryMeta[] = [];
  for (let index = 0; index < entryCount; index += 1) {
    const parsedEntry = parseCentralDirectoryEntry(data, offset);
    entries.push(parsedEntry.entry);
    offset = parsedEntry.nextOffset;
  }

  if (offset > data.length) {
    throw new Error(
      'Invalid ZIP archive: central directory extends past the declared size',
    );
  }

  while (offset < data.length) {
    offset = parseCentralDirectoryTrailer(data, offset).nextOffset;
  }

  return entries;
}

/**
 * Parses only the local file header for one entry and returns where the payload starts.
 */
export function parseLocalFileHeader(
  data: Uint8Array,
  offsetValue: number | bigint,
): ParsedLocalFileHeader {
  let offset =
    typeof offsetValue === 'bigint'
      ? toSafeNumber(offsetValue, 'Local file header offset')
      : offsetValue;

  assertZipRange(data, offset, 30, 'local file header');
  if (readUint(data, offset) !== ZIP_LOCAL_FILE_HEADER_SIGNATURE) {
    throw new Error('Invalid ZIP archive: local file header signature is missing');
  }

  offset += 4;
  offset += 2;
  const generalPurposeFlag = readUshort(data, offset);
  offset += 2;
  const compressionMethod = readUshort(data, offset);
  offset += 2;
  offset += 4;
  offset += 4;
  offset += 8;

  const nameLength = readUshort(data, offset);
  offset += 2;
  const extraLength = readUshort(data, offset);
  offset += 2;

  assertZipRange(data, offset, nameLength + extraLength, 'local file header payload');
  const path = decodeZipPath(data, offset, nameLength, generalPurposeFlag);
  const dataOffset = offset + nameLength + extraLength;

  return {
    path,
    generalPurposeFlag,
    compressionMethod,
    dataOffset,
  };
}
