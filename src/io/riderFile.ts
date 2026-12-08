import type { ChannelRow, Musician, ObjectKind, RiderDoc, StageObject } from '../model/types';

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

class Bad extends Error {}

function obj(v: unknown): Record<string, unknown> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Bad();
  return v as Record<string, unknown>;
}
function arr(v: unknown, missingOk = true): unknown[] {
  if (v === undefined && missingOk) return [];
  if (!Array.isArray(v)) throw new Bad();
  return v;
}
function str(v: unknown, def = ''): string {
  if (v === undefined || v === null) return def;
  if (typeof v !== 'string') throw new Bad();
  return v;
}
function num(v: unknown, def?: number): number {
  if (v === undefined && def !== undefined) return def;
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new Bad();
  return v;
}
function bool(v: unknown, def = false): boolean {
  if (v === undefined) return def;
  if (typeof v !== 'boolean') throw new Bad();
  return v;
}
function id(v: unknown): string {
  if (typeof v !== 'string' || !v) throw new Bad();
  return v;
}
function row(v: unknown): ChannelRow {
  const r = obj(v);
  return { id: id(r.id), instrument: str(r.instrument), mic: str(r.mic), stand: str(r.stand) };
}
function object(v: unknown): StageObject {
  const o = obj(v);
  return {
    id: id(o.id), kind: str(o.kind, 'generic') as ObjectKind, label: str(o.label),
    x: num(o.x), y: num(o.y), w: num(o.w), d: num(o.d), h: num(o.h, 0), rotation: num(o.rotation, 0),
    musicianId: o.musicianId === undefined || o.musicianId === null ? null : id(o.musicianId),
    section: str(o.section), channelGroup: str(o.channelGroup),
    channels: arr(o.channels).map(row),
    power: arr(o.power).map((p) => { const q = obj(p); return { count: num(q.count, 1), description: str(q.description) }; }),
    stands: num(o.stands, 0),
    ...(o.offsets === undefined ? {} : { offsets: offsets(o.offsets) }),
  };
}
function offsets(v: unknown): StageObject['offsets'] {
  const src = obj(v); const out: NonNullable<StageObject['offsets']> = {};
  for (const k of ['label', 'person', 'badge'] as const) {
    if (src[k] === undefined) continue;
    const a = arr(src[k], false);
    if (a.length !== 2) throw new Bad();
    out[k] = [num(a[0]), num(a[1])];
  }
  return out;
}
function musician(v: unknown): Musician {
  const m = obj(v);
  return {
    id: id(m.id), name: str(m.name), role: str(m.role), initials: str(m.initials),
    monitorType: str(m.monitorType), monitorObs: str(m.monitorObs), ownMixer: bool(m.ownMixer), section: str(m.section),
  };
}

export function parseRider(text: string): RiderDoc {
  let raw: any;
  try { raw = JSON.parse(text); } catch { throw new RiderFileError(DAMAGED); }
  if (!raw || typeof raw !== 'object' || raw.format !== 'rider' || typeof raw.version !== 'number') {
    throw new RiderFileError(DAMAGED);
  }
  if (raw.version > 1) throw new RiderFileError(NEWER);
  try {
    const band = obj(raw.band);
    const stage = obj(raw.stage);
    const texts = raw.texts === undefined ? {} : obj(raw.texts);
    const doc: RiderDoc = {
      format: 'rider', version: 1,
      band: { name: str(band.name), logo: band.logo === undefined || band.logo === null ? null : str(band.logo) },
      stage: { width: num(stage.width), depth: num(stage.depth) },
      musicians: arr(raw.musicians).map(musician),
      objects: arr(raw.objects).map(object),
      looseRows: arr(raw.looseRows).map((r) => ({ ...row(r), group: str(obj(r).group) })),
      channelOrder: arr(raw.channelOrder).map(id),
      groupHeaders: bool(raw.groupHeaders),
      auxOrder: arr(raw.auxOrder).map(id),
      texts: { monitorNotes: str(texts.monitorNotes), contact: str(texts.contact) },
    };
    doc.channelOrder = normalizeChannelOrder(doc);
    const ids = new Set(doc.musicians.map((m) => m.id));
    doc.auxOrder = [...doc.auxOrder.filter((x) => ids.has(x)), ...doc.musicians.map((m) => m.id).filter((x) => !doc.auxOrder.includes(x))];
    for (const o of doc.objects) if (o.musicianId && !ids.has(o.musicianId)) o.musicianId = null;
    return doc;
  } catch (e) {
    if (e instanceof Bad) throw new RiderFileError(DAMAGED);
    throw e;
  }
}
