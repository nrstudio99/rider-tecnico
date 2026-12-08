import { useApp } from './storeContext';
import { NumField, TextField } from './fields';

export function Inspector() {
  const [store, { doc, selection }] = useApp();
  const o = doc.objects.find((x) => x.id === selection);
  if (!o) {
    return (
      <div class="inspector">
        <h3>Palco</h3>
        <NumField label="Palco: boca de cena (m)" value={doc.stage.width} min={1} onCommit={(v) => store.setStage(v, doc.stage.depth)} />
        <NumField label="Palco: fundo (m)" value={doc.stage.depth} min={1} onCommit={(v) => store.setStage(doc.stage.width, v)} />
        <p class="hint">Arrasta objetos da lista para o palco. Clica num objeto para o editar.</p>
      </div>
    );
  }
  const up = (patch: Parameters<typeof store.updateObject>[1]) => store.updateObject(o.id, patch);
  return (
    <div class="inspector">
      <h3>{o.label}</h3>
      <TextField label="Nome" value={o.label} onCommit={(v) => up({ label: v })} />
      <div class="row2">
        <NumField label="X (m)" value={o.x} onCommit={(v) => store.moveObject(o.id, v, o.y)} />
        <NumField label="Y (m)" value={o.y} onCommit={(v) => store.moveObject(o.id, o.x, v)} />
      </div>
      <div class="row3">
        <NumField label="Largura (m)" value={o.w} min={0.05} onCommit={(v) => up({ w: v })} />
        <NumField label="Profundidade (m)" value={o.d} min={0.05} onCommit={(v) => up({ d: v })} />
        <NumField label="Altura (m)" value={o.h} min={0} onCommit={(v) => up({ h: v })} />
      </div>
      <NumField label="Rotação (°)" value={o.rotation} step={15} onCommit={(v) => store.rotateObject(o.id, v)} />
      <button type="button" class="danger" onClick={() => store.removeObject(o.id)}>Apagar objeto</button>
    </div>
  );
}
