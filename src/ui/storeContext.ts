import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import { useStore, type Store, type State } from '../state/store';

export const StoreCtx = createContext<Store>(null as unknown as Store);

export function useApp(): [Store, State] {
  const store = useContext(StoreCtx);
  return [store, useStore(store)];
}
