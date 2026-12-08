import { render } from 'preact';
import { App } from './ui/App';
import { StoreCtx, LibraryCtx } from './ui/storeContext';
import { createLibraryStore } from './state/library';
import { createStore } from './state/store';
import { newRider } from './model/defaults';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import './ui/app.css';

const store = createStore(newRider('Nova banda', 10, 5));
const library = createLibraryStore();
render(<StoreCtx.Provider value={store}><LibraryCtx.Provider value={library}><App /></LibraryCtx.Provider></StoreCtx.Provider>, document.getElementById('app')!);

// Só em desenvolvimento: carregar um rider a partir de texto (usado em capturas e testes).
if (import.meta.env.DEV) {
  (window as any).__loadRiderText = async (t: string) => {
    const { parseRider } = await import('./io/riderFile');
    store.replaceDoc(parseRider(t));
  };
}
