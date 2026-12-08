import { useState } from 'preact/hooks';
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
  const [, library] = useLib();
  const [tab, setTab] = useState<Tab>('palco');
  const [showNew, setShowNew] = useState(false);

  const confirmDiscard = () => !store.getState().dirty || confirm('Há alterações por guardar. Continuar e perdê-las?');

  return (
    <div class="app">
      <header class="toolbar no-print">
        <strong class="title">{doc.band.name}{dirty ? ' •' : ''}</strong>
        <button type="button" onClick={() => { if (confirmDiscard()) setShowNew(true); }}>Novo</button>
        <nav class="tabs">
          {TABS.map(([k, label]) => (
            <button key={k} type="button" class={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{label}</button>
          ))}
        </nav>
      </header>
      {tab === 'palco' && (
        <main class="workspace">
          <div class="sidebar"><Palette /><LibraryPanel /></div>
          <StageEditor library={library} />
          <Inspector />
        </main>
      )}
      {tab === 'vias' && <main class="page"><ChannelOrderEditor /></main>}
      {tab === 'monicao' && <main class="page"><MusiciansEditor /></main>}
      {tab === 'textos' && <main class="page"><TextsEditor /></main>}
      {tab === 'preview' && (
        <main class="page preview">
          <div class="preview-actions no-print"><button type="button" onClick={() => window.print()}>Imprimir / PDF</button></div>
          <RiderPages doc={doc} />
        </main>
      )}
      {showNew && (
        <NewRiderDialog onCancel={() => setShowNew(false)}
          onCreate={(n, w, d) => { store.replaceDoc(newRider(n, w, d)); setShowNew(false); setTab('palco'); }} />
      )}
    </div>
  );
}
