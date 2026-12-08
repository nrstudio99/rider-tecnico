import type { StageObject } from '../model/types';
import { useApp } from './storeContext';
import { TextField } from './fields';
import { useState } from 'preact/hooks';
import { parseChannelPaste } from '../rider/paste';

/** Linhas de um objeto, pela ordem global. */
export function ChannelTableEditor({ o }: { o: StageObject }) {
  const [store, { doc }] = useApp();
  const [pasting, setPasting] = useState(false);
  const [text, setText] = useState('');
  const pasted = parseChannelPaste(text);
  const pos = new Map(doc.channelOrder.map((id, i) => [id, i]));
  const rows = [...o.channels].sort((a, b) => (pos.get(a.id) ?? 0) - (pos.get(b.id) ?? 0));
  const swap = (i: number, j: number) => {
    const order = [...doc.channelOrder];
    const a = order.indexOf(rows[i].id), b = order.indexOf(rows[j].id);
    [order[a], order[b]] = [order[b], order[a]];
    store.setChannelOrder(order);
  };
  return (
    <div class="channel-table">
      <h4>Vias</h4>
      {rows.map((r, i) => (
        <div key={r.id} class="channel-row">
          <TextField label={`Instrumento ${i + 1}`} value={r.instrument} onCommit={(v) => store.updateRow(r.id, { instrument: v })} />
          <TextField label={`MIC/D.I. ${i + 1}`} value={r.mic} onCommit={(v) => store.updateRow(r.id, { mic: v })} />
          <TextField label={`Tripé/Obs. ${i + 1}`} value={r.stand} onCommit={(v) => store.updateRow(r.id, { stand: v })} />
          <div class="row-actions">
            <button type="button" aria-label={`Subir via ${i + 1}`} disabled={i === 0} onClick={() => swap(i, i - 1)}>↑</button>
            <button type="button" aria-label={`Descer via ${i + 1}`} disabled={i === rows.length - 1} onClick={() => swap(i, i + 1)}>↓</button>
            <button type="button" aria-label={`Apagar via ${i + 1}`} onClick={() => store.removeRow(r.id)}>×</button>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => store.addObjectRow(o.id)}>Acrescentar via</button>
      {!pasting && <button type="button" onClick={() => setPasting(true)}>Colar várias vias…</button>}
      {pasting && (
        <div class="paste-box">
          <label class="field">
            <span>Uma via por linha: Instrumento; MIC/D.I.; Tripé (ou colado do Excel)</span>
            <textarea aria-label="Vias a colar" rows={8} value={text} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} />
          </label>
          <button type="button" disabled={pasted.length === 0} onClick={() => {
            for (const r of pasted) store.addObjectRow(o.id, r);
            setText(''); setPasting(false);
          }}>{pasted.length === 1 ? 'Acrescentar 1 via' : `Acrescentar ${pasted.length} vias`}</button>
          <button type="button" onClick={() => { setText(''); setPasting(false); }}>Cancelar</button>
        </div>
      )}
    </div>
  );
}
