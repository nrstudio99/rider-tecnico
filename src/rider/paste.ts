export interface PastedRow { instrument: string; mic: string; stand: string }

const HEADER = /^(n\.?º?|nº|#|via|vias|canal|ch|instrumento)$/i;

/** Uma via por linha. Colunas por tabulação, ';' ou '|'; o número da via, se vier, é ignorado. */
export function parseChannelPaste(text: string): PastedRow[] {
  const out: PastedRow[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const sep = raw.includes('\t') ? '\t' : line.includes(';') ? ';' : line.includes('|') ? '|' : null;
    let cells = (sep ? raw.split(sep) : [line]).map((c) => c.trim());
    if (cells.some((c) => HEADER.test(c)) && cells.some((c) => /instrumento/i.test(c))) continue;
    if (cells.length > 1 && /^\d+[.)]?$/.test(cells[0])) cells = cells.slice(1);
    else cells[0] = cells[0].replace(/^\d+[.)]?\s+/, '');
    while (cells.length > 1 && cells.at(-1) === '' && cells.length > 3) cells.pop();
    const [instrument = '', mic = '', stand = ''] = cells;
    if (!instrument && !mic && !stand) continue;
    out.push({ instrument, mic, stand });
  }
  return out;
}
