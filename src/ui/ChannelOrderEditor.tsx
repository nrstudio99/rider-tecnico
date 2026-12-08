import { useApp } from './storeContext';
import { buildChannelList } from '../rider/channels';
import { TextField } from './fields';

export function ChannelOrderEditor() {
  const [store, { doc }] = useApp();
  const lines = buildChannelList(doc);
  const objName = new Map(doc.objects.map((o) => [o.id, o.label]));
  const loose = new Map(doc.looseRows.map((r) => [r.id, r]));
  const move = (id: string, delta: number) => {
    const order = [...doc.channelOrder];
    const i = order.indexOf(id), j = i + delta;
    if (j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    store.setChannelOrder(order);
  };
  return (
    <div class="panel channel-order">
      <div class="panel-head">
        <h2>Lista de vias</h2>
        <label class="check"><input type="checkbox" checked={doc.groupHeaders} onChange={(e) => store.setGroupHeaders((e.target as HTMLInputElement).checked)} /> Cabeçalhos de grupo</label>
        <button type="button" onClick={() => store.addLooseRow('')}>Linha solta</button>
      </div>
      <p class="hint">As vias vêm dos objetos do palco. Edita-as no objeto (separador Palco) ou aqui nas linhas soltas. A ordem desta lista é a do rider.</p>
      <table>
        <thead><tr><th>Via</th><th>Instrumento</th><th>MIC/D.I.</th><th>Tripé/Obs.</th><th>Objeto</th><th /></tr></thead>
        <tbody>
          {lines.map((l, i) => l.type === 'header' ? (
            <tr key={`h${i}`} class="header"><td /><td colSpan={5}>{l.group || '—'}</td></tr>
          ) : (
            <tr key={l.rowId} class="row">
              <td>{l.via}</td>
              {loose.has(l.rowId) ? (
                <>
                  <td><TextField label={`Instrumento via ${l.via}`} value={l.instrument} onCommit={(v) => store.updateRow(l.rowId, { instrument: v })} /></td>
                  <td><TextField label={`MIC/D.I. via ${l.via}`} value={l.mic} onCommit={(v) => store.updateRow(l.rowId, { mic: v })} /></td>
                  <td><TextField label={`Tripé/Obs. via ${l.via}`} value={l.stand} onCommit={(v) => store.updateRow(l.rowId, { stand: v })} /></td>
                  <td><TextField label={`Grupo via ${l.via}`} value={loose.get(l.rowId)!.group} onCommit={(v) => store.updateRow(l.rowId, { group: v })} /></td>
                </>
              ) : (
                <>
                  <td>{l.instrument}</td><td>{l.mic}</td><td>{l.stand}</td>
                  <td class="muted">{l.objectId ? objName.get(l.objectId) : ''}</td>
                </>
              )}
              <td class="row-actions">
                <button type="button" aria-label="Subir" onClick={() => move(l.rowId, -1)}>↑</button>
                <button type="button" aria-label="Descer" onClick={() => move(l.rowId, 1)}>↓</button>
                {loose.has(l.rowId) && <button type="button" aria-label="Apagar linha" onClick={() => store.removeRow(l.rowId)}>×</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
