import type { RiderDoc, StageObject } from '../model/types';

export type ChannelLine =
  | { type: 'header'; group: string }
  | { type: 'row'; via: number; instrument: string; mic: string; stand: string; rowId: string; objectId: string | null };

interface RowInfo { instrument: string; mic: string; stand: string; group: string; objectId: string | null }

function rowIndex(doc: RiderDoc): Map<string, RowInfo> {
  const m = new Map<string, RowInfo>();
  for (const o of doc.objects) for (const c of o.channels) m.set(c.id, { ...c, group: o.channelGroup, objectId: o.id });
  for (const r of doc.looseRows) m.set(r.id, { ...r, objectId: null });
  return m;
}

export function buildChannelList(doc: RiderDoc): ChannelLine[] {
  const idx = rowIndex(doc);
  const out: ChannelLine[] = [];
  let via = 0;
  let prevGroup: string | undefined;
  for (const id of doc.channelOrder) {
    const r = idx.get(id);
    if (!r) continue;
    if (doc.groupHeaders && r.group !== prevGroup) out.push({ type: 'header', group: r.group });
    prevGroup = r.group;
    via += 1;
    out.push({ type: 'row', via, instrument: r.instrument, mic: r.mic, stand: r.stand, rowId: id, objectId: r.objectId });
  }
  return out;
}

export function formatRanges(nums: number[]): string {
  const sorted = [...nums].sort((a, b) => a - b);
  const parts: string[] = [];
  let i = 0;
  while (i < sorted.length) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
    parts.push(i === j ? `${sorted[i]}` : `${sorted[i]}–${sorted[j]}`);
    i = j + 1;
  }
  return parts.join(', ');
}

export function channelRangesByObject(doc: RiderDoc): Map<string, string> {
  const vias = new Map<string, number[]>();
  for (const l of buildChannelList(doc)) {
    if (l.type !== 'row' || !l.objectId) continue;
    if (!vias.has(l.objectId)) vias.set(l.objectId, []);
    vias.get(l.objectId)!.push(l.via);
  }
  const out = new Map<string, string>();
  for (const [k, v] of vias) out.set(k, formatRanges(v));
  return out;
}

export function insertObjectRows(doc: RiderDoc, obj: StageObject): string[] {
  const idx = rowIndex(doc);
  const newIds = obj.channels.map((c) => c.id);
  const newSet = new Set(newIds);
  const order = doc.channelOrder.filter((id) => !newSet.has(id));
  let last = -1;
  order.forEach((id, i) => { if (idx.get(id)?.group === obj.channelGroup && obj.channelGroup !== '') last = i; });
  if (last === -1) return [...order, ...newIds];
  return [...order.slice(0, last + 1), ...newIds, ...order.slice(last + 1)];
}
