import { render } from 'preact';
import { App } from './ui/App';
import { StoreCtx } from './ui/storeContext';
import { createStore } from './state/store';
import { newRider } from './model/defaults';
import './ui/app.css';

const store = createStore(newRider('Nova banda', 10, 5));
render(<StoreCtx.Provider value={store}><App /></StoreCtx.Provider>, document.getElementById('app')!);

// Só em desenvolvimento: carregar um rider a partir de texto (usado em capturas e testes).
if (import.meta.env.DEV) {
  (window as any).__loadRiderText = async (t: string) => {
    const { parseRider } = await import('./io/riderFile');
    store.replaceDoc(parseRider(t));
  };
}
