import { newId } from '../model/ids';
import type { LibraryItem, Musician, StageObject } from '../model/types';

const clone = <T>(v: T): T => structuredClone(v);

export function toLibraryItem(obj: StageObject, musician: Musician | null, name: string): LibraryItem {
  const { id: _i, x: _x, y: _y, musicianId: _m, ...rest } = clone(obj);
  let mus: Omit<Musician, 'id'> | null = null;
  if (musician) { const { id: _mid, ...m } = clone(musician); mus = m; }
  return { id: newId(), name, object: rest, musician: mus };
}

export function instantiate(item: LibraryItem, x: number, y: number): { object: StageObject; musician: Musician | null } {
  const musician: Musician | null = item.musician ? { ...clone(item.musician), id: newId() } : null;
  const base = clone(item.object);
  const object: StageObject = {
    ...base, id: newId(), x, y, musicianId: musician ? musician.id : null,
    channels: base.channels.map((c) => ({ ...c, id: newId() })),
  };
  return { object, musician };
}
