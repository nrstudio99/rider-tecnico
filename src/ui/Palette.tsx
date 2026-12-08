import { KIND_DEFAULTS } from '../model/defaults';
import type { ObjectKind } from '../model/types';
import { useApp } from './storeContext';

export const DRAG_KIND = 'application/x-rider-kind';
const KINDS: ObjectKind[] = ['riser', 'drums', 'percussion', 'keys', 'guitarAmp', 'bassAmp', 'guitar', 'bass', 'pedalboard', 'vocalMic', 'horn', 'laptop', 'talkback', 'wedge', 'generic'];

export function Palette() {
  const [store, { doc }] = useApp();
  return (
    <div class="palette">
      <h3>Objetos</h3>
      {KINDS.map((k) => (
        <button key={k} type="button" draggable
          onDragStart={(e) => e.dataTransfer?.setData(DRAG_KIND, k)}
          onClick={() => store.addObject(k, doc.stage.width / 2, doc.stage.depth / 2)}>
          {KIND_DEFAULTS[k].palette ?? KIND_DEFAULTS[k].label}
        </button>
      ))}
    </div>
  );
}
