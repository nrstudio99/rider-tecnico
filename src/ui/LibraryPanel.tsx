import { useApp, useLib } from './storeContext';

export const LIB_DRAG = 'application/x-rider-lib';

export function LibraryPanel() {
  const [store, { doc }] = useApp();
  const [lib, { items }] = useLib();
  return (
    <div class="library">
      <h3>Biblioteca</h3>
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
