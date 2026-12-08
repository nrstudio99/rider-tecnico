import { useEffect, useRef } from 'preact/hooks';
import type { ObjectKind, TextPart } from '../../model/types';
import { useApp } from '../storeContext';
import { DRAG_KIND } from '../Palette';
import { LIB_DRAG } from '../LibraryPanel';
import { PlotSvg } from './PlotSvg';

function toStage(svg: SVGSVGElement, clientX: number, clientY: number) {
  const p = svg.createSVGPoint(); p.x = clientX; p.y = clientY;
  const r = p.matrixTransform(svg.getScreenCTM()!.inverse());
  return { x: r.x, y: r.y };
}

export function StageEditor({ library }: { library?: { items: import('../../model/types').LibraryItem[] } }) {
  const [store, { doc, selection }] = useApp();
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t !== document.body && !t.closest('.stage-editor')) return;
      const sel = store.getState().selection;
      if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); store.removeObject(sel); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [store]);

  function startDrag(id: string, e: PointerEvent) {
    // o preventDefault impede o campo em edição de perder o foco: grava-o antes de mudar de seleção
    (document.activeElement as HTMLElement | null)?.blur?.();
    e.preventDefault();
    store.select(id);
    const svg = svgRef.current!;
    const o = store.getState().doc.objects.find((x) => x.id === id)!;
    const start = toStage(svg, e.clientX, e.clientY);
    const dx = o.x - start.x, dy = o.y - start.y;
    const move = (ev: PointerEvent) => { const p = toStage(svg, ev.clientX, ev.clientY); store.moveObject(id, p.x + dx, p.y + dy); };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  function startTextDrag(id: string, part: TextPart, e: PointerEvent) {
    (document.activeElement as HTMLElement | null)?.blur?.();
    e.preventDefault();
    store.select(id);
    const svg = svgRef.current!;
    const o = store.getState().doc.objects.find((x) => x.id === id)!;
    const [ox, oy] = o.offsets?.[part] ?? [0, 0];
    const start = toStage(svg, e.clientX, e.clientY);
    const move = (ev: PointerEvent) => { const p = toStage(svg, ev.clientX, ev.clientY); store.setOffset(id, part, ox + p.x - start.x, oy + p.y - start.y); };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  function startRotate(id: string, e: PointerEvent) {
    e.preventDefault();
    const svg = svgRef.current!;
    const move = (ev: PointerEvent) => {
      const o = store.getState().doc.objects.find((x) => x.id === id)!;
      const p = toStage(svg, ev.clientX, ev.clientY);
      let deg = (Math.atan2(p.y - o.y, p.x - o.x) * 180) / Math.PI + 90;
      if (!ev.shiftKey) deg = Math.round(deg / 15) * 15;
      store.rotateObject(id, Math.round(deg));
    };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    const p = toStage(svgRef.current!, e.clientX, e.clientY);
    const kind = e.dataTransfer?.getData(DRAG_KIND);
    if (kind) { store.addObject(kind as ObjectKind, p.x, p.y); return; }
    const libId = e.dataTransfer?.getData(LIB_DRAG);
    const item = libId && library?.items.find((i) => i.id === libId);
    if (item) store.addFromLibrary(item, p.x, p.y);
  }

  return (
    <div class="stage-editor" onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
      <PlotSvg doc={doc} mode="edit" selection={selection} svgRef={svgRef}
        onObjectPointerDown={startDrag} onRotatePointerDown={startRotate} onTextPointerDown={startTextDrag}
        onBackgroundPointerDown={() => store.select(null)} />
    </div>
  );
}
