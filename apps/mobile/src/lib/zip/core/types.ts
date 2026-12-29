export interface ParsedZipEntryMeta {
  path: string;
  compressionMethod: number;
  generalPurposeFlag: number;
  crc32: number;
  compressedSize: bigint;
  uncompressedSize: bigint;
  localHeaderOffset: bigint;
}

export interface ParsedLocalFileHeader {
  path: string;
  generalPurposeFlag: number;
  compressionMethod: number;
  dataOffset: number;
}
