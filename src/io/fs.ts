import { get, set, del } from 'idb-keyval';
import type { LibraryDoc, RiderDoc } from '../model/types';
import { parseRider, serializeRider } from './riderFile';
import { emptyLibrary, parseLibrary, serializeLibrary } from './libraryFile';

type Handle = FileSystemFileHandle & {
  queryPermission?: (o: { mode: 'readwrite' }) => Promise<PermissionState>;
  requestPermission?: (o: { mode: 'readwrite' }) => Promise<PermissionState>;
};

const w = window as any;
export const RIDER_TYPES = [{ description: 'Rider técnico', accept: { 'application/json': ['.rider'] } }];
export const LIB_TYPES = [{ description: 'Biblioteca de riders', accept: { 'application/json': ['.riderlib'] } }];
export const LIB_SUGGESTED_NAME = 'biblioteca.riderlib';
const LIB_KEY = 'library-handle';

export const fsSupported = () => typeof w.showOpenFilePicker === 'function';

/** Abre um .rider. Lança RiderFileError se o conteúdo for inválido; devolve null se o utilizador cancelar. */
export async function openRider(): Promise<{ doc: RiderDoc; handle: Handle } | null> {
  let handle: Handle;
  try { [handle] = await w.showOpenFilePicker({ types: RIDER_TYPES, multiple: false }); }
  catch (e: any) { if (e?.name === 'AbortError') return null; throw e; }
  const text = await (await handle.getFile()).text();
  return { doc: parseRider(text), handle };
}

async function write(handle: Handle, text: string) {
  const ws = await handle.createWritable();
  await ws.write(text);
  await ws.close();
}

const safeName = (s: string) => (s.trim() || 'rider').replace(/[\\/:*?"<>|]+/g, '-');

/** Guarda no mesmo ficheiro; sem handle pergunta onde. Devolve null se o utilizador cancelar. */
export async function saveRider(doc: RiderDoc, handle: Handle | null): Promise<Handle | null> {
  if (!handle) {
    try { handle = await w.showSaveFilePicker({ suggestedName: `${safeName(doc.band.name)}.rider`, types: RIDER_TYPES }); }
    catch (e: any) { if (e?.name === 'AbortError') return null; throw e; }
  }
  await write(handle!, serializeRider(doc));
  return handle;
}

export const saveRiderAs = (doc: RiderDoc) => saveRider(doc, null);

/** Handle da biblioteca guardado de uma sessão anterior, e se ainda tem permissão. */
export async function getLibraryHandle(): Promise<{ handle: Handle; granted: boolean } | null> {
  const handle = (await get(LIB_KEY)) as Handle | undefined;
  if (!handle) return null;
  const state = (await handle.queryPermission?.({ mode: 'readwrite' })) ?? 'granted';
  return { handle, granted: state === 'granted' };
}

/** Tem de ser chamado num clique do utilizador. */
export async function regrantLibrary(handle: Handle): Promise<boolean> {
  return ((await handle.requestPermission?.({ mode: 'readwrite' })) ?? 'granted') === 'granted';
}

export async function chooseLibraryFile(mode: 'open' | 'create'): Promise<Handle | null> {
  let handle: Handle;
  try {
    handle = mode === 'open'
      ? (await w.showOpenFilePicker({ types: LIB_TYPES }))[0]
      : await w.showSaveFilePicker({ suggestedName: LIB_SUGGESTED_NAME, types: LIB_TYPES });
  } catch (e: any) { if (e?.name === 'AbortError') return null; throw e; }
  return handle;
}

/** Lembra a biblioteca entre sessões. Só depois de a ler (ou criar) com sucesso. */
export async function rememberLibrary(handle: Handle) {
  try { await set(LIB_KEY, handle); } catch { /* sem IndexedDB: fica só nesta sessão */ }
}

export async function forgetLibrary() { await del(LIB_KEY); }

export async function loadLibrary(handle: Handle): Promise<LibraryDoc> {
  const text = await (await handle.getFile()).text();
  return text.trim() ? parseLibrary(text) : emptyLibrary();
}

export async function saveLibrary(handle: Handle, lib: LibraryDoc) {
  await write(handle, serializeLibrary(lib));
}
