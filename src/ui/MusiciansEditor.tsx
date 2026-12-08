import { useApp } from './storeContext';
import { TextField } from './fields';
import { buildIemNote, musiciansInAuxOrder } from '../rider/monitors';
import { initialsOf } from '../state/store';

const MONITOR_TYPES = ['In Ear', 'Auscultador', 'Wedge', 'Nenhuma'];

export function MusiciansEditor() {
  const [store, { doc }] = useApp();
  const list = musiciansInAuxOrder(doc);
  const move = (i: number, d: number) => {
    const ids = list.map((m) => m.id);
    const j = i + d;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    store.setAuxOrder(ids);
  };
  return (
    <div class="panel">
      <div class="panel-head">
        <h2>Músicos e monição</h2>
        <button type="button" onClick={() => store.addMusician({})}>Acrescentar músico</button>
      </div>
      <p class="hint">Cada músico é uma linha da tabela de monição (AUX), pela ordem desta lista.</p>
      {list.map((m, i) => {
        const n = i + 1;
        return (
          <div key={m.id} class="musician">
            <strong class="aux">AUX {n}</strong>
            <TextField label={`Nome ${n}`} value={m.name} onCommit={(v) => store.updateMusician(m.id, { name: v, initials: m.initials || initialsOf(v) })} />
            <TextField label={`Função ${n}`} value={m.role} onCommit={(v) => store.updateMusician(m.id, { role: v })} />
            <TextField label={`Iniciais ${n}`} value={m.initials} onCommit={(v) => store.updateMusician(m.id, { initials: v.slice(0, 3).toUpperCase() })} />
            <label class="field"><span>Monição</span>
              <select aria-label={`Monição ${n}`} value={m.monitorType} onChange={(e) => store.updateMusician(m.id, { monitorType: (e.target as HTMLSelectElement).value })}>
                {[...new Set([...MONITOR_TYPES, m.monitorType])].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            <TextField label={`Obs. ${n}`} value={m.monitorObs} onCommit={(v) => store.updateMusician(m.id, { monitorObs: v })} />
            <label class="check"><input type="checkbox" aria-label={`Mixer própria ${n}`} checked={m.ownMixer}
              onChange={(e) => store.updateMusician(m.id, { ownMixer: (e.target as HTMLInputElement).checked })} /> Mixer própria</label>
            <div class="row-actions">
              <button type="button" aria-label={`Subir AUX ${n}`} onClick={() => move(i, -1)}>↑</button>
              <button type="button" aria-label={`Descer AUX ${n}`} onClick={() => move(i, 1)}>↓</button>
              <button type="button" aria-label={`Apagar músico ${n}`} onClick={() => { if (confirm('Apagar este músico? Os objetos dele ficam no palco.')) store.removeMusician(m.id); }}>×</button>
            </div>
          </div>
        );
      })}
      <h3>Notas</h3>
      <p class="iem-note">{buildIemNote(doc)}</p>
      <TextField label="Notas da monição" multiline value={doc.texts.monitorNotes} onCommit={(v) => store.setTexts({ monitorNotes: v })} />
    </div>
  );
}
