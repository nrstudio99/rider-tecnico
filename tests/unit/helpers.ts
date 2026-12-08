import { newRider } from '../../src/model/defaults';
import type { RiderDoc, StageObject, ChannelRow } from '../../src/model/types';

export function rows(prefix: string, n: number, start = 1): ChannelRow[] {
  return Array.from({ length: n }, (_, i) => ({ id: `${prefix}${i + start}`, instrument: `${prefix} ${i + start}`, mic: 'Mic', stand: 'Tripé' }));
}

export function obj(id: string, patch: Partial<StageObject> = {}): StageObject {
  return { id, kind: 'generic', label: id, x: 1, y: 1, w: 1, d: 1, h: 0, rotation: 0, musicianId: null,
    section: '', channelGroup: '', channels: [], power: [], stands: 0, ...patch };
}

export function doc(objects: StageObject[] = []): RiderDoc {
  const d = newRider('Teste', 10, 5);
  d.objects = objects;
  d.channelOrder = objects.flatMap((o) => o.channels.map((c) => c.id));
  return d;
}
