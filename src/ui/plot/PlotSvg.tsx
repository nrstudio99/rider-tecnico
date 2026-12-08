import type { Ref } from 'preact';
import type { RiderDoc, StageObject, TextPart } from '../../model/types';
import { channelRangesByObject } from '../../rider/channels';
import { formatMeters } from '../../rider/requirements';
import { isOutsideStage } from '../../state/store';
import { ObjectIcon } from './icons';

interface Props {
  doc: RiderDoc;
  mode: 'edit' | 'print';
  selection?: string | null;
  svgRef?: Ref<SVGSVGElement>;
  onObjectPointerDown?: (id: string, e: PointerEvent) => void;
  onRotatePointerDown?: (id: string, e: PointerEvent) => void;
  onBackgroundPointerDown?: (e: PointerEvent) => void;
  onTextPointerDown?: (id: string, part: TextPart, e: PointerEvent) => void;
}

const MARGIN_X = 1.0, TOP = 1.0, BOTTOM = 1.4;
const ORANGE = '#e07a1f';

function halfExtents(o: StageObject) {
  const a = (o.rotation * Math.PI) / 180;
  const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  return { hw: (o.w * c + o.d * s) / 2, hd: (o.w * s + o.d * c) / 2 };
}

const isPersonAt = (k: StageObject['kind']) => k === 'vocalMic' || k === 'horn';

export function PlotSvg({ doc, mode, selection, svgRef, onObjectPointerDown, onRotatePointerDown, onBackgroundPointerDown, onTextPointerDown }: Props) {
  const { width: W, depth: D } = doc.stage;
  const ranges = channelRangesByObject(doc);
  const musicians = new Map(doc.musicians.map((m) => [m.id, m]));
  const ordered = [...doc.objects].sort((a, b) => Number(b.kind === 'riser') - Number(a.kind === 'riser'));
  const vb = `${-MARGIN_X} ${-TOP} ${W + 2 * MARGIN_X} ${D + TOP + BOTTOM}`;
  const gridX = Array.from({ length: Math.floor(W) }, (_, i) => i + 1).filter((v) => v < W);
  const gridY = Array.from({ length: Math.floor(D) }, (_, i) => i + 1).filter((v) => v < D);

  return (
    <svg ref={svgRef} viewBox={vb} width="100%" height="100%" preserveAspectRatio="xMidYMid meet"
      font-family="Inter, system-ui, sans-serif" style={{ display: 'block', touchAction: 'none' }} data-plot>
      <rect data-stage x={0} y={0} width={String(W)} height={String(D)} fill="#fbfbfc" stroke="#1f2933" stroke-width={0.04}
        onPointerDown={onBackgroundPointerDown as any} />
      <g stroke="#e3e7ec" stroke-width={0.01} pointer-events="none">
        {gridX.map((x) => <line key={`x${x}`} x1={x} x2={x} y1={0} y2={D} />)}
        {gridY.map((y) => <line key={`y${y}`} x1={0} x2={W} y1={y} y2={y} />)}
      </g>

      {/* cotas */}
      <g stroke="#52606d" stroke-width={0.015} fill="#52606d" font-size={0.2}>
        <line x1={0} x2={W} y1={-0.35} y2={-0.35} marker-start="url(#arr)" marker-end="url(#arr)" />
        <text x={W / 2} y={-0.45} text-anchor="middle" stroke="none">{`${formatMeters(W)} m (boca de cena)`}</text>
        <line x1={-0.35} x2={-0.35} y1={0} y2={D} marker-start="url(#arr)" marker-end="url(#arr)" />
        <text x={-0.45} y={D / 2} text-anchor="middle" stroke="none" transform={`rotate(-90 ${-0.45} ${D / 2})`}>{`${formatMeters(D)} m (fundo)`}</text>
      </g>
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#52606d" />
        </marker>
      </defs>

      {/* frente do palco */}
      <line x1={0} x2={W} y1={D + 0.25} y2={D + 0.25} stroke="#1f2933" stroke-width={0.06} />
      <text x={W / 2} y={D + 0.6} text-anchor="middle" font-size={0.2} font-weight="700" letter-spacing="0.06" fill="#52606d">
        ▲ FRENTE DO PALCO · PÚBLICO ▲
      </text>
      <g transform={`translate(0 ${D + 1.0})`} font-size={0.16} fill="#52606d">
        <path d="M 0 0 L 0 0.1 L 1 0.1 L 1 0" fill="none" stroke="#1f2933" stroke-width={0.02} />
        <text x={1.15} y={0.12}>1 m · grelha de 1 m</text>
      </g>

      {ordered.map((o) => {
        const outside = mode === 'edit' && isOutsideStage(o, doc.stage);
        const selected = mode === 'edit' && selection === o.id;
        const { hw, hd } = halfExtents(o);
        const m = o.musicianId ? musicians.get(o.musicianId) : undefined;
        const range = ranges.get(o.id);
        const behind = o.kind === 'keys' || o.kind === 'laptop';
        const personY = isPersonAt(o.kind) ? o.y + 0.35 : behind ? o.y - hd - 0.25 : o.y + hd + 0.25;
        let labelY = m && !behind ? personY + 0.4 : o.y + hd + 0.22;
        if (labelY > D - 0.05) labelY = (m && behind ? personY : o.y - hd) - 0.25;
        const labelX = Math.min(Math.max(o.x, 0.7), W - 0.7);
        const name = o.kind === 'riser' ? '' : o.label;
        const [pdx, pdy] = o.offsets?.person ?? [0, 0];
        const [ldx, ldy] = o.offsets?.label ?? [0, 0];
        const [bdx, bdy] = o.offsets?.badge ?? [0, 0];
        const px = o.x + pdx, py = personY + pdy;
        // em edição, cada texto arrasta-se sozinho (sem mover o objeto)
        const grab = (part: TextPart) => mode === 'edit'
          ? { 'data-text': part, style: { cursor: 'grab' }, onPointerDown: (e: any) => { e.stopPropagation(); onTextPointerDown?.(o.id, part, e); } }
          : {};
        return (
          <g key={o.id} data-id={o.id} data-outside={String(outside)} style={{ cursor: mode === 'edit' ? 'move' : undefined }}
            onPointerDown={(e: any) => onObjectPointerDown?.(o.id, e)}>
            <g transform={`translate(${o.x} ${o.y}) rotate(${o.rotation})`}>
              <ObjectIcon o={o} />
              {(outside || selected) && (
                <rect x={-o.w / 2 - 0.05} y={-o.d / 2 - 0.05} width={o.w + 0.1} height={o.d + 0.1} fill="none"
                  stroke={outside ? '#d64545' : '#2f6fde'} stroke-width={0.03} stroke-dasharray={selected && !outside ? '0.08 0.05' : undefined} />
              )}
            </g>
            {m && (
              <g {...grab('person')}>
                <circle cx={px} cy={py} r={0.17} fill="#1f2933"><title>{m.name || m.role}</title></circle>
                <text x={px} y={py + 0.055} font-size={0.14} font-weight="700" text-anchor="middle" fill="#fff">{m.initials}</text>
                {m.name.trim() && (
                  <text x={px + 0.22} y={py + 0.05} font-size={0.13} font-weight="600" fill="#1f2933"
                    stroke="#fff" stroke-width={0.04} paint-order="stroke">{m.name.trim().split(/\s+/)[0]}</text>
                )}
              </g>
            )}
            {name && <text {...grab('label')} x={labelX + ldx} y={labelY + ldy} font-size={0.14} font-weight="600" text-anchor="middle" fill="#1f2933">{name}</text>}
            {range && (
              <g {...grab('badge')}>
                <rect x={o.x + hw - 0.05 + bdx} y={o.y - hd - 0.12 + bdy} width={0.1 + range.length * 0.09} height={0.22} rx={0.04} fill={ORANGE} />
                <text x={o.x + hw + bdx} y={o.y - hd + 0.04 + bdy} font-size={0.15} font-weight="700" fill="#fff">{range}</text>
              </g>
            )}
            {selected && (
              <circle data-rotate cx={o.x} cy={o.y - hd - 0.35} r={0.1} fill="#fff" stroke="#2f6fde" stroke-width={0.03} style={{ cursor: 'grab' }}
                onPointerDown={(e: any) => { e.stopPropagation(); onRotatePointerDown?.(o.id, e); }} />
            )}
          </g>
        );
      })}
    </svg>
  );
}
