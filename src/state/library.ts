import { useEffect, useState } from 'preact/hooks';
import type { LibraryDoc, LibraryItem } from '../model/types';
import { emptyLibrary } from '../io/libraryFile';

export function createLibraryStore(initial: LibraryDoc = emptyLibrary()) {
  let lib = initial;
  const subs = new Set<(l: LibraryDoc) => void>();
  const set = (l: LibraryDoc) => { lib = l; subs.forEach((f) => f(l)); };
  return {
    get: () => lib,
    subscribe(fn: (l: LibraryDoc) => void) { subs.add(fn); return () => { subs.delete(fn); }; },
    replace: set,
    addItem(item: LibraryItem) { set({ ...lib, items: [...lib.items, item] }); },
    renameItem(id: string, name: string) { set({ ...lib, items: lib.items.map((i) => (i.id === id ? { ...i, name } : i)) }); },
    removeItem(id: string) { set({ ...lib, items: lib.items.filter((i) => i.id !== id) }); },
  };
}
export type LibraryStore = ReturnType<typeof createLibraryStore>;

export function useLibrary(store: LibraryStore): LibraryDoc {
  const [, force] = useState(0);
  useEffect(() => store.subscribe(() => force((n) => n + 1)), [store]);
  return store.get();
}
