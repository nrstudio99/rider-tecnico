import type { RiderDoc } from '../model/types';

export class RiderFileError extends Error {
  constructor(message: string) { super(message); this.name = 'RiderFileError'; }
}

const DAMAGED = 'O ficheiro está danificado ou não é um rider.';
const NEWER = 'Este rider foi criado numa versão mais recente da app.';

export function serializeRider(doc: RiderDoc): string {
  return JSON.stringify(doc, null, 2);
}

export function allRowIds(doc: RiderDoc): string[] {
  return [...doc.objects.flatMap((o) => o.channels.map((c) => c.id)), ...doc.looseRows.map((r) => r.id)];
}

export function normalizeChannelOrder(doc: RiderDoc): string[] {
  const existing = allRowIds(doc);
  const set = new Set(existing);
  const kept = doc.channelOrder.filter((id) => set.has(id));
  const keptSet = new Set(kept);
  return [...kept, ...existing.filter((id) => !keptSet.has(id))];
}

export function parseRider(text: string): RiderDoc {
  let raw: any;
  try { raw = JSON.parse(text); } catch { throw new RiderFileError(DAMAGED); }
  if (!raw || typeof raw !== 'object' || raw.format !== 'rider' || typeof raw.version !== 'number') {
    throw new RiderFileError(DAMAGED);
  }
  if (raw.version > 1) throw new RiderFileError(NEWER);
  const ok = raw.band && raw.stage && Array.isArray(raw.musicians) && Array.isArray(raw.objects)
    && Array.isArray(raw.looseRows) && Array.isArray(raw.channelOrder) && Array.isArray(raw.auxOrder) && raw.texts;
  if (!ok) throw new RiderFileError(DAMAGED);
  const doc = raw as RiderDoc;
  doc.channelOrder = normalizeChannelOrder(doc);
  return doc;
}
