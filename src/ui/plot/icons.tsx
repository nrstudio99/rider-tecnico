import type { StageObject } from '../../model/types';
import { formatMeters } from '../../rider/requirements';

const INK = '#1f2933';
const CYM = { fill: '#f7e3a1', stroke: '#b08900', 'stroke-width': 0.015 };
const SHELL = { fill: '#ffffff', stroke: INK, 'stroke-width': 0.02 };

/** Desenha o objeto centrado em (0,0), com w (x) por d (y) metros, visto de cima. */
export function ObjectIcon({ o }: { o: StageObject }) {
  const { w, d } = o;
  const hw = w / 2, hd = d / 2;
  const s = Math.min(w, d);
  switch (o.kind) {
    case 'riser':
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} fill="#e4e7eb" stroke="#7b8794" stroke-width={0.02} stroke-dasharray="0.08 0.05" />
          <text x={-hw + 0.06} y={-hd + 0.17} font-size={0.13} fill="#52606d">
            {`${formatMeters(w)}×${formatMeters(d)}×${formatMeters(o.h)}`}
          </text>
        </g>
      );
    case 'drums':
      return (
        <g>
          <circle cx={0} cy={-0.05 * d} r={0.17 * s} {...SHELL} />
          <circle cx={-0.2 * w} cy={0.15 * d} r={0.09 * s} {...SHELL} />
          <circle cx={-0.12 * w} cy={-0.3 * d} r={0.08 * s} {...SHELL} />
          <circle cx={0.12 * w} cy={-0.3 * d} r={0.08 * s} {...SHELL} />
          <circle cx={0.25 * w} cy={0.12 * d} r={0.11 * s} {...SHELL} />
          <circle cx={-0.36 * w} cy={-0.05 * d} r={0.09 * s} {...CYM} />
          <circle cx={-0.32 * w} cy={-0.36 * d} r={0.11 * s} {...CYM} />
          <circle cx={0.34 * w} cy={-0.34 * d} r={0.12 * s} {...CYM} />
          <circle cx={0.38 * w} cy={0.34 * d} r={0.1 * s} {...CYM} />
        </g>
      );
    case 'percussion':
      return (
        <g>
          <circle cx={-0.18 * w} cy={-0.12 * d} r={0.16 * s} {...SHELL} />
          <circle cx={0.18 * w} cy={-0.12 * d} r={0.13 * s} {...SHELL} />
          <circle cx={-0.34 * w} cy={0.28 * d} r={0.1 * s} {...CYM} />
          <circle cx={0.34 * w} cy={0.28 * d} r={0.1 * s} {...CYM} />
        </g>
      );
    case 'keys': {
      const keys = Math.max(4, Math.round(w / 0.06));
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} fill="#fff" stroke={INK} stroke-width={0.025} />
          {Array.from({ length: keys - 1 }, (_, i) => (
            <line key={i} x1={-hw + ((i + 1) * w) / keys} x2={-hw + ((i + 1) * w) / keys} y1={-hd} y2={hd} stroke={INK} stroke-width={0.008} />
          ))}
        </g>
      );
    }
    case 'guitar':
    case 'bass':
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} rx={0.03} fill="#fff" stroke={INK} stroke-width={0.02} />
          <text x={0} y={0.045} font-size={0.12} font-weight="700" text-anchor="middle" fill={INK}>DI</text>
        </g>
      );
    case 'guitarAmp':
    case 'bassAmp':
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} rx={0.02} fill="#323f4b" />
          <text x={0} y={0.05} font-size={0.13} text-anchor="middle" fill="#fff" font-weight="700">{o.kind === 'bassAmp' ? 'BX' : 'GTR'}</text>
        </g>
      );
    case 'pedalboard':
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} rx={0.02} fill="#52606d" />
          {[-0.3, -0.1, 0.1, 0.3].map((f) => <circle key={f} cx={f * w} cy={0} r={0.035} fill="#cbd2d9" />)}
        </g>
      );
    case 'vocalMic':
    case 'talkback':
      return <circle cx={0} cy={0} r={Math.min(0.09, s / 2)} fill="#2f6fde" stroke="#fff" stroke-width={0.03} />;
    case 'horn':
      return (
        <g>
          <circle cx={0} cy={0} r={s / 2} fill="#fff" stroke={INK} stroke-width={0.02} />
          <circle cx={0} cy={0} r={s / 5} fill={INK} />
        </g>
      );
    case 'laptop':
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} rx={0.02} fill="#cbd2d9" stroke={INK} stroke-width={0.02} />
          <rect x={-hw + 0.05} y={-hd + 0.05} width={w - 0.1} height={d / 2 - 0.05} fill="#fff" />
        </g>
      );
    case 'wedge':
      return <path d={`M ${-hw} ${-hd} L ${hw} ${-hd} L ${hw * 0.7} ${hd} L ${-hw * 0.7} ${hd} Z`} fill="#9aa5b1" stroke={INK} stroke-width={0.02} />;
    default:
      return <rect x={-hw} y={-hd} width={w} height={d} fill="#f5f7fa" stroke={INK} stroke-width={0.02} />;
  }
}
