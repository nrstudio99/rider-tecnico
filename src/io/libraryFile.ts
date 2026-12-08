import type { LibraryDoc } from '../model/types';
import { RiderFileError } from './riderFile';

export function emptyLibrary(): LibraryDoc {
  return { format: 'rider-lib', version: 1, items: [], musicians: [] };
}

export function serializeLibrary(lib: LibraryDoc): string {
  return JSON.stringify(lib, null, 2);
}

export function parseLibrary(text: string): LibraryDoc {
  const DAMAGED = 'O ficheiro está danificado ou não é uma biblioteca.';
  let raw: any;
  try { raw = JSON.parse(text); } catch { throw new RiderFileError(DAMAGED); }
  if (!raw || raw.format !== 'rider-lib' || typeof raw.version !== 'number') throw new RiderFileError(DAMAGED);
  if (raw.version > 1) throw new RiderFileError('Esta biblioteca foi criada numa versão mais recente da app.');
  if (!Array.isArray(raw.items) || !Array.isArray(raw.musicians)) throw new RiderFileError(DAMAGED);
  return raw as LibraryDoc;
}
