import { KIND_DEFAULTS } from '../model/defaults';
import type { ObjectKind } from '../model/types';
import { useApp, useLib } from './storeContext';
import { NumField, TextField } from './fields';
import { ChannelTableEditor } from './ChannelTableEditor';
import { toLibraryItem } from '../library/library';
import { initialsOf } from '../state/store';

export function Inspector() {
  const [store, { doc, selection }] = useApp();
  const [lib] = useLib();
  const o = doc.objects.find((x) => x.id === selection);
  if (!o) {
    return (
      <div class="inspector">
        <h3>Palco</h3>
        <NumField label="Palco: boca de cena (m)" value={doc.stage.width} min={1} onCommit={(v) => store.setStage(v, doc.stage.depth)} />
        <NumField label="Palco: fundo (m)" value={doc.stage.depth} min={1} onCommit={(v) => store.setStage(doc.stage.width, v)} />
        <p class="hint">Arrasta objetos da lista para o palco. Clica num objeto para o editar. Os nomes, os músicos e as vias (laranja) também se arrastam. Delete apaga o objeto selecionado.</p>
      </div>
    );
  }
  const up = (patch: Parameters<typeof store.updateObject>[1]) => store.updateObject(o.id, patch);
  const musician = doc.musicians.find((m) => m.id === o.musicianId) ?? null;
  return (
    <div class="inspector" key={o.id}>
      <h3>{o.label}</h3>
      <label class="field">
        <span>Tipo</span>
        <select aria-label="Tipo" value={o.kind} onChange={(e) => store.changeKind(o.id, (e.target as HTMLSelectElement).value as ObjectKind)}>
          {(Object.keys(KIND_DEFAULTS) as ObjectKind[]).map((k) => <option key={k} value={k}>{KIND_DEFAULTS[k].palette ?? KIND_DEFAULTS[k].label}</option>)}
        </select>
      </label>
      <TextField label="Nome" value={o.label} onCommit={(v) => up({ label: v })} />
      {o.kind !== 'riser' && (
        <label class="field">
          <span>Músico</span>
          <select aria-label="Músico" value={o.musicianId ?? ''} onChange={(e) => {
            const v = (e.target as HTMLSelectElement).value;
            if (v === '__new') {
              const name = prompt('Nome do músico') ?? '';
              const id = store.addMusician({ name, role: o.label, initials: initialsOf(name || o.label), section: o.section });
              up({ musicianId: id });
            } else up({ musicianId: v || null });
          }}>
            <option value="">(nenhum)</option>
            {doc.musicians.map((m) => <option key={m.id} value={m.id}>{m.name || m.role}</option>)}
            <option value="__new">+ Novo músico…</option>
          </select>
        </label>
      )}
      <div class="row2">
        <TextField label="Secção (página 1)" value={o.section} onCommit={(v) => up({ section: v })} />
        <TextField label="Grupo de vias" value={o.channelGroup} onCommit={(v) => up({ channelGroup: v })} />
      </div>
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
      {o.kind !== 'riser' && <ChannelTableEditor o={o} />}
      {o.kind !== 'riser' && (
        <div class="power">
          <h4>Corrente</h4>
          {o.power.map((p, i) => (
            <div key={i} class="power-row">
              <NumField label={`Pontos ${i + 1}`} value={p.count} step={1} min={0}
                onCommit={(v) => up({ power: o.power.map((x, j) => (j === i ? { ...x, count: Math.round(v) } : x)) })} />
              <TextField label={`Descrição ${i + 1}`} value={p.description}
                onCommit={(v) => up({ power: o.power.map((x, j) => (j === i ? { ...x, description: v } : x)) })} />
              <button type="button" aria-label={`Apagar corrente ${i + 1}`} onClick={() => up({ power: o.power.filter((_, j) => j !== i) })}>×</button>
            </div>
          ))}
          <button type="button" onClick={() => up({ power: [...o.power, { count: 1, description: '' }] })}>Acrescentar ponto de energia</button>
          <NumField label="Estantes" value={o.stands} step={1} min={0} onCommit={(v) => up({ stands: Math.round(v) })} />
        </div>
      )}
      <div class="inspector-actions">
        <button type="button" onClick={() => lib.addItem(toLibraryItem(o, musician, musician?.name ? `${o.label} (${musician.name})` : o.label))}>Guardar na biblioteca</button>
        {o.offsets && Object.keys(o.offsets).length > 0 && (
          <button type="button" onClick={() => store.resetOffsets(o.id)}>Repor textos</button>
        )}
        <button type="button" class="danger" onClick={() => store.removeObject(o.id)}>Apagar objeto</button>
      </div>
    </div>
  );
}
