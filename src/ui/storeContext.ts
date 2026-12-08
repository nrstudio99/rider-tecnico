import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import { useStore, type Store, type State } from '../state/store';
import { useLibrary, type LibraryStore } from '../state/library';
import type { LibraryDoc } from '../model/types';

export const StoreCtx = createContext<Store>(null as unknown as Store);
export const LibraryCtx = createContext<LibraryStore>(null as unknown as LibraryStore);

export function useApp(): [Store, State] {
  const store = useContext(StoreCtx);
  return [store, useStore(store)];
}

export function useLib(): [LibraryStore, LibraryDoc] {
  const lib = useContext(LibraryCtx);
  return [lib, useLibrary(lib)];
}
