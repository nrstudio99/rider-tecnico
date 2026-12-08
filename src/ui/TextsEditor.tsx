import { useApp } from './storeContext';
import { TextField } from './fields';

export function TextsEditor({ onPickLogo }: { onPickLogo?: (f: File) => void }) {
  const [store, { doc }] = useApp();
  return (
    <div class="panel">
      <h2>Banda e textos</h2>
      <TextField label="Nome da banda (no rider)" value={doc.band.name} onCommit={(v) => store.setBand({ name: v })} />
      <div class="logo-field">
        <span class="field"><span>Logo</span></span>
        {doc.band.logo ? <img src={doc.band.logo} alt="Logo da banda" class="logo-preview" /> : <p class="hint">Sem logo.</p>}
        <label class="file-btn">Escolher imagem…
          <input type="file" accept="image/*" aria-label="Escolher logo" onChange={(e) => {
            const input = e.target as HTMLInputElement;
            const f = input.files?.[0]; if (f) onPickLogo?.(f);
            input.value = '';
          }} />
        </label>
        {doc.band.logo && <button type="button" onClick={() => store.setBand({ logo: null })}>Tirar logo</button>}
      </div>
      <TextField label="Contacto (final da página de monição)" multiline value={doc.texts.contact} onCommit={(v) => store.setTexts({ contact: v })} />
    </div>
  );
}
