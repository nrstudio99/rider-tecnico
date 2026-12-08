import { useEffect, useRef, useState } from 'preact/hooks';

let seq = 0;
const useId = () => useState(() => `f${++seq}`)[0];

/** Campo não controlado: o DOM guarda o que se escreve; só é atualizado de fora quando não tem o foco. */
function useSyncedInput<T extends HTMLInputElement | HTMLTextAreaElement>(value: string) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && document.activeElement !== el && el.value !== value) el.value = value;
  }, [value]);
  return ref;
}

export function NumField({ label, value, onCommit, min }: { label: string; value: number; onCommit: (v: number) => void; step?: number; min?: number }) {
  const id = useId();
  const ref = useSyncedInput<HTMLInputElement>(String(value));
  const commit = (e: Event) => {
    const el = e.target as HTMLInputElement;
    const v = parseFloat(el.value.replace(',', '.'));
    if (Number.isFinite(v) && (min === undefined || v >= min)) { if (v !== value) onCommit(v); } else el.value = String(value);
  };
  return (
    <label class="field" for={id}>
      <span>{label}</span>
      <input ref={ref} id={id} type="text" inputMode="decimal" defaultValue={String(value)}
        onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') commit(e); }} />
    </label>
  );
}

export function TextField({ label, value, onCommit, multiline }: { label: string; value: string; onCommit: (v: string) => void; multiline?: boolean }) {
  const id = useId();
  const ref = useSyncedInput<any>(value);
  const commit = (e: Event) => { const v = (e.target as HTMLInputElement).value; if (v !== value) onCommit(v); };
  return (
    <label class="field" for={id}>
      <span>{label}</span>
      {multiline ? <textarea ref={ref} id={id} rows={4} defaultValue={value} onBlur={commit} />
        : <input ref={ref} id={id} type="text" defaultValue={value} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') commit(e); }} />}
    </label>
  );
}
