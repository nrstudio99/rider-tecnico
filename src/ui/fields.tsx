import { useEffect, useState } from 'preact/hooks';

let seq = 0;
const useId = () => useState(() => `f${++seq}`)[0];

export function NumField({ label, value, onCommit, step = 0.1, min }: { label: string; value: number; onCommit: (v: number) => void; step?: number; min?: number }) {
  const id = useId();
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const commit = (e: Event) => {
    const raw = (e.target as HTMLInputElement).value;
    const v = parseFloat(raw.replace(',', '.'));
    if (Number.isFinite(v) && (min === undefined || v >= min)) onCommit(v); else setText(String(value));
  };
  return (
    <label class="field" for={id}>
      <span>{label}</span>
      <input id={id} type="text" inputMode="decimal" value={text} data-step={step}
        onInput={(e) => setText((e.target as HTMLInputElement).value)}
        onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') commit(e); }} />
    </label>
  );
}

export function TextField({ label, value, onCommit, multiline }: { label: string; value: string; onCommit: (v: string) => void; multiline?: boolean }) {
  const id = useId();
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const props = {
    id, value: text,
    onInput: (e: Event) => setText((e.target as HTMLInputElement).value),
    onBlur: (e: Event) => { const v = (e.target as HTMLInputElement).value; if (v !== value) onCommit(v); },
  };
  return (
    <label class="field" for={id}>
      <span>{label}</span>
      {multiline ? <textarea rows={4} {...props} />
        : <input type="text" {...props} onKeyDown={(e) => { if (e.key === 'Enter') props.onBlur(e); }} />}
    </label>
  );
}
