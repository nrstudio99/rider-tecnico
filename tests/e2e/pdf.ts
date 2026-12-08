import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

export async function readPdf(buf: Buffer) {
  const pdf = await getDocument({ data: new Uint8Array(buf) }).promise;
  const pages: { width: number; height: number; text: string }[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const p = await pdf.getPage(i);
    const vp = p.getViewport({ scale: 1 });
    const tc = await p.getTextContent();
    pages.push({ width: vp.width, height: vp.height, text: tc.items.map((it: any) => it.str).join(' ') });
  }
  return pages;
}

/** O pdfjs perde alguns sinais (meia-risca, parêntese) ao extrair texto; compara só letras e números. */
export const norm = (s: string) => s.normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
