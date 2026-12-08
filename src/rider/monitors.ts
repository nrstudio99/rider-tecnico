import type { Musician, RiderDoc } from '../model/types';

export interface MonitorLine { aux: string; musician: string; type: string; obs: string }

export function musiciansInAuxOrder(doc: RiderDoc): Musician[] {
  return doc.auxOrder.map((id) => doc.musicians.find((m) => m.id === id)).filter((m): m is Musician => !!m);
}

export function buildMonitorTable(doc: RiderDoc): MonitorLine[] {
  return musiciansInAuxOrder(doc).map((m, i) => ({
    aux: `AUX ${i + 1}`,
    musician: m.name ? (m.role ? `${m.name} – ${m.role}` : m.name) : m.role,
    type: m.monitorType,
    obs: m.monitorObs,
  }));
}

function joinPt(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;
}

export function buildIemNote(doc: RiderDoc): string {
  const base = 'Os in ears são trazidos pelos próprios músicos. A empresa de som deverá fornecer os sistemas IEM';
  const own = musiciansInAuxOrder(doc).filter((m) => m.ownMixer).map((m) => m.role || m.name);
  return own.length ? `${base}, exceto para a ${joinPt(own)} dado terem mixer própria.` : `${base}.`;
}
