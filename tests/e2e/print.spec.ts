import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { readPdf, norm } from './pdf';

const fixture = () => JSON.parse(readFileSync('tests/fixtures/brasil-show.rider', 'utf8'));

async function load(page: Page, doc: unknown) {
  await page.goto('/');
  await page.waitForFunction(() => (window as any).__loadRiderText);
  await page.evaluate((t) => (window as any).__loadRiderText(t), JSON.stringify(doc));
  await page.getByRole('button', { name: 'Pré-visualização', exact: true }).click();
  await page.emulateMedia({ media: 'print' });
  return readPdf(await page.pdf({ preferCSSPageSize: true, printBackground: true }));
}

test('rider Brasil Show em 4 páginas A4', async ({ page }) => {
  const pages = await load(page, fixture());
  expect(pages).toHaveLength(4);
  for (const p of pages.slice(0, 3)) expect(p.height).toBeGreaterThan(p.width);
  expect(pages[3].width).toBeGreaterThan(pages[3].height);
  const all = pages.map((p) => p.text).join('\n');
  expect(norm(pages[0].text)).toContain(norm('3 pontos de energia (tablet)'));
  expect(norm(pages[1].text)).toContain(norm('Voz – Cláudia (Cantora)'));
  expect(norm(pages[2].text)).toContain(norm('AUX 11'));
  expect(norm(pages[3].text)).toContain(norm('1–14'));
  expect(norm(all)).toContain(norm('RIDER TÉCNICO'));
});

test('lista de vias longa continua noutra folha com cabeçalho', async ({ page }) => {
  const d = fixture();
  const extra = Array.from({ length: 9 }, (_, i) => ({ id: `x${i}`, instrument: `Extra ${i + 1}`, mic: 'Mic', stand: 'Tripé', group: '' }));
  d.looseRows.push(...extra);
  d.channelOrder.push(...extra.map((r: any) => r.id));
  const pages = await load(page, d);
  expect(pages).toHaveLength(5);
  expect(norm(pages[1].text)).toContain(norm('Instrumento'));
  expect(norm(pages[2].text)).toContain(norm('Instrumento'));
  expect(norm(pages[2].text)).toContain(norm('Extra 9'));
});
