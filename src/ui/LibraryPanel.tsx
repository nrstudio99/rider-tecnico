import { useApp, useLib } from './storeContext';

export const LIB_DRAG = 'application/x-rider-lib';

export type LibraryStatus = 'none' | 'needs-permission' | 'ready';

export function LibraryPanel({ status = 'none', onOpen, onCreate, onRegrant }: { status?: LibraryStatus; onOpen?: () => void; onCreate?: () => void; onRegrant?: () => void }) {
  const [store, { doc }] = useApp();
  const [lib, { items }] = useLib();
  return (
    <div class="library">
      <h3>Biblioteca</h3>
      {status === 'none' && (
        <div class="lib-file">
          <p class="hint">A biblioteca não está ligada a um ficheiro: o que guardares perde-se ao fechar.</p>
          <button type="button" onClick={onOpen}>Abrir biblioteca…</button>
          <button type="button" onClick={onCreate}>Criar biblioteca…</button>
        </div>
      )}
      {status === 'needs-permission' && <button type="button" onClick={onRegrant}>Reativar biblioteca</button>}
      {items.length === 0 && <p class="hint">Vazia. Seleciona um objeto e usa “Guardar na biblioteca”.</p>}
      {items.map((it) => (
        <div key={it.id} class="library-item" draggable onDragStart={(e) => e.dataTransfer?.setData(LIB_DRAG, it.id)}>
          <span title={it.name}>{it.name}</span>
          <button type="button" aria-label="Pôr no palco" title="Pôr no palco"
            onClick={() => store.addFromLibrary(it, doc.stage.width / 2, doc.stage.depth / 2)}>+</button>
          <button type="button" aria-label={`Apagar ${it.name} da biblioteca`} title="Apagar"
            onClick={() => { if (confirm(`Apagar “${it.name}” da biblioteca?`)) lib.removeItem(it.id); }}>×</button>
        </div>
      ))}
    </div>
  );
}
