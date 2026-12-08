import { useEffect, useRef, useState } from 'preact/hooks';
import * as files from '../io/fs';
import { downscaleLogo } from '../io/logo';
import type { LibraryStatus } from './LibraryPanel';
import { useApp } from './storeContext';
import { Palette } from './Palette';
import { StageEditor } from './plot/StageEditor';
import { Inspector } from './Inspector';
import { LibraryPanel } from './LibraryPanel';
import { ChannelOrderEditor } from './ChannelOrderEditor';
import { MusiciansEditor } from './MusiciansEditor';
import { TextsEditor } from './TextsEditor';
import { useLib } from './storeContext';
import { RiderPages } from './preview/RiderPages';
import { newRider } from '../model/defaults';

type Tab = 'palco' | 'vias' | 'monicao' | 'textos' | 'preview';
const TABS: [Tab, string][] = [['palco', 'Palco'], ['vias', 'Vias'], ['monicao', 'Monição'], ['textos', 'Textos'], ['preview', 'Pré-visualização']];

function NewRiderDialog({ onCreate, onCancel }: { onCreate: (n: string, w: number, d: number) => void; onCancel: () => void }) {
  const [name, setName] = useState('');
  const [w, setW] = useState('10');
  const [d, setD] = useState('5');
  const num = (s: string) => parseFloat(s.replace(',', '.'));
  const valid = name.trim() && num(w) > 0 && num(d) > 0;
  return (
    <div class="modal" role="dialog" aria-label="Novo rider">
      <form onSubmit={(e) => { e.preventDefault(); if (valid) onCreate(name.trim(), num(w), num(d)); }}>
        <h2>Novo rider</h2>
        <label class="field"><span>Nome da banda</span><input aria-label="Nome da banda" value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} /></label>
        <label class="field"><span>Boca de cena (m)</span><input aria-label="Boca de cena (m)" value={w} onInput={(e) => setW((e.target as HTMLInputElement).value)} /></label>
        <label class="field"><span>Fundo (m)</span><input aria-label="Fundo (m)" value={d} onInput={(e) => setD((e.target as HTMLInputElement).value)} /></label>
        <div class="actions">
          <button type="button" onClick={onCancel}>Cancelar</button>
          <button type="submit" disabled={!valid}>Criar</button>
        </div>
      </form>
    </div>
  );
}

export function App() {
  const [store, { doc, dirty }] = useApp();
  const [libStore, library] = useLib();
  const [tab, setTab] = useState<Tab>('palco');
  const [showNew, setShowNew] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const handle = useRef<FileSystemFileHandle | null>(null);
  const libHandle = useRef<FileSystemFileHandle | null>(null);
  const [libStatus, setLibStatus] = useState<LibraryStatus>('none');

  const confirmDiscard = () => !store.getState().dirty || confirm('Há alterações por guardar. Continuar e perdê-las?');
  const run = async (fn: () => Promise<void>) => { setError(null); try { await fn(); } catch (e: any) { setError(e?.message ?? String(e)); } };

  const open = () => run(async () => {
    if (!confirmDiscard()) return;
    const r = await files.openRider();
    if (!r) return;
    store.replaceDoc(r.doc); handle.current = r.handle; setFileName(r.handle.name); setTab('palco');
  });
  const commitFocused = () => { const a = document.activeElement as HTMLElement | null; if (a && a.matches('input, textarea')) a.blur(); };
  const save = (as = false) => run(async () => {
    commitFocused();
    const h = await (as ? files.saveRiderAs(store.getState().doc) : files.saveRider(store.getState().doc, handle.current));
    if (!h) return;
    handle.current = h; setFileName(h.name); store.markSaved();
  });

  // aviso ao fechar com alterações por guardar
  useEffect(() => {
    const onUnload = (e: BeforeUnloadEvent) => { commitFocused(); if (store.getState().dirty) { e.preventDefault(); e.returnValue = ''; } };
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(e.shiftKey); } };
    window.addEventListener('beforeunload', onUnload);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('beforeunload', onUnload); window.removeEventListener('keydown', onKey); };
  }, []);

  // biblioteca: ficheiro lembrado entre sessões e gravado a cada alteração
  const libReady = useRef(false);
  const attachLibrary = async (h: FileSystemFileHandle) => {
    const lib = await files.loadLibrary(h); // se falhar, nada fica ligado ao ficheiro
    libReady.current = false;
    libStore.replace(lib);
    libHandle.current = h; libReady.current = true;
    await files.rememberLibrary(h);
    setLibStatus('ready');
  };
  useEffect(() => {
    if (!files.fsSupported()) return;
    files.getLibraryHandle().then((r) => {
      if (!r) return;
      if (r.granted) run(() => attachLibrary(r.handle)); else { libHandle.current = r.handle; setLibStatus('needs-permission'); }
    }).catch(() => {});
    return libStore.subscribe((lib) => { if (libHandle.current && libReady.current) files.saveLibrary(libHandle.current, lib).catch((e) => setError(`Não foi possível gravar a biblioteca: ${e?.message ?? e}`)); });
  }, []);
  const libActions = {
    status: libStatus,
    onOpen: () => run(async () => { const h = await files.chooseLibraryFile('open'); if (h) await attachLibrary(h); }),
    onCreate: () => run(async () => { const h = await files.chooseLibraryFile('create'); if (h) { await files.saveLibrary(h, libStore.get()); libHandle.current = h; libReady.current = true; await files.rememberLibrary(h); setLibStatus('ready'); } }),
    onRegrant: () => run(async () => { if (libHandle.current && await files.regrantLibrary(libHandle.current)) await attachLibrary(libHandle.current); }),
  };

  return (
    <div class="app">
      <header class="toolbar no-print">
        <strong class="title">{doc.band.name}{dirty ? ' •' : ''}</strong>
        {fileName && <span class="file-name">{fileName}</span>}
        <button type="button" onClick={() => { if (confirmDiscard()) setShowNew(true); }}>Novo</button>
        <button type="button" onClick={open}>Abrir</button>
        <button type="button" onClick={() => save(false)}>Guardar</button>
        <button type="button" onClick={() => save(true)}>Guardar como</button>
        <nav class="tabs">
          {TABS.map(([k, label]) => (
            <button key={k} type="button" class={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{label}</button>
          ))}
        </nav>
      </header>
      {error && <div class="error-banner no-print" role="alert">{error} <button type="button" aria-label="Fechar aviso" onClick={() => setError(null)}>×</button></div>}
      {tab === 'palco' && (
        <main class="workspace">
          <div class="sidebar"><Palette /><LibraryPanel {...libActions} /></div>
          <StageEditor library={library} />
          <Inspector />
        </main>
      )}
      {tab === 'vias' && <main class="page"><ChannelOrderEditor /></main>}
      {tab === 'monicao' && <main class="page"><MusiciansEditor /></main>}
      {tab === 'textos' && <main class="page"><TextsEditor onPickLogo={(f) => run(async () => store.setBand({ logo: await downscaleLogo(f) }))} /></main>}
      {tab === 'preview' && (
        <main class="page preview">
          <div class="preview-actions no-print"><button type="button" onClick={() => window.print()}>Imprimir / PDF</button></div>
          <RiderPages doc={doc} />
        </main>
      )}
      {showNew && (
        <NewRiderDialog onCancel={() => setShowNew(false)}
          onCreate={(n, w, d) => { store.replaceDoc(newRider(n, w, d)); handle.current = null; setFileName(null); setShowNew(false); setTab('palco'); }} />
      )}
    </div>
  );
}
