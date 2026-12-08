import type { PowerItem, RiderDoc, StageObject } from '../model/types';

export interface RequirementsPage {
  stage: { width: number; depth: number };
  risers: { section: string; count: number; w: number; d: number; h: number }[];
  power: { section: string; lines: PowerItem[] }[];
  others: { section: string; text: string }[];
}

export function formatMeters(n: number): string {
  return String(Math.round(n * 100) / 100).replace('.', ',');
}

export function formatPower(p: PowerItem): string {
  const base = p.count === 1 ? '1 ponto de energia' : `${p.count} pontos de energia`;
  return p.description ? `${base} ${p.description}` : base;
}

export function sectionOf(doc: RiderDoc, o: StageObject): string {
  if (o.section) return o.section;
  const m = o.musicianId ? doc.musicians.find((x) => x.id === o.musicianId) : undefined;
  return m?.section || m?.role || o.label;
}

function sectionOrder(doc: RiderDoc): (s: string) => number {
  const rowSection = new Map<string, string>();
  for (const o of doc.objects) for (const c of o.channels) rowSection.set(c.id, sectionOf(doc, o));
  const order: string[] = [];
  for (const id of doc.channelOrder) {
    const s = rowSection.get(id);
    if (s !== undefined && !order.includes(s)) order.push(s);
  }
  return (s) => { const i = order.indexOf(s); return i === -1 ? Number.MAX_SAFE_INTEGER : i; };
}

function groupBy<T>(items: T[], key: (t: T) => string, rank: (s: string) => number): [string, T[]][] {
  const m = new Map<string, T[]>();
  for (const it of items) { const k = key(it); if (!m.has(k)) m.set(k, []); m.get(k)!.push(it); }
  return [...m.entries()].map((e, i) => ({ e, i })).sort((a, b) => rank(a.e[0]) - rank(b.e[0]) || a.i - b.i).map((x) => x.e);
}

export function buildRequirements(doc: RiderDoc): RequirementsPage {
  const rank = sectionOrder(doc);
  const sec = (o: StageObject) => sectionOf(doc, o);

  const risers: RequirementsPage['risers'] = [];
  for (const [section, objs] of groupBy(doc.objects.filter((o) => o.kind === 'riser'), sec, rank)) {
    for (const o of objs) {
      const same = risers.find((r) => r.section === section && r.w === o.w && r.d === o.d && r.h === o.h);
      if (same) same.count += 1; else risers.push({ section, count: 1, w: o.w, d: o.d, h: o.h });
    }
  }

  const power: RequirementsPage['power'] = [];
  for (const [section, objs] of groupBy(doc.objects.filter((o) => o.power.some((p) => p.count > 0)), sec, rank)) {
    const lines: PowerItem[] = [];
    for (const p of objs.flatMap((o) => o.power)) {
      if (p.count <= 0) continue;
      const same = lines.find((l) => l.description === p.description);
      if (same) same.count += p.count; else lines.push({ ...p });
    }
    power.push({ section, lines });
  }

  const others: RequirementsPage['others'] = [];
  for (const [section, objs] of groupBy(doc.objects.filter((o) => o.stands > 0), sec, rank)) {
    const n = objs.reduce((a, o) => a + o.stands, 0);
    others.push({ section, text: n === 1 ? '1 estante' : `${n} estantes` });
  }

  return { stage: { ...doc.stage }, risers, power, others };
}
