import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { newRider, stagePoint } from './helpers';

const brasil = readFileSync('tests/fixtures/brasil-show.rider', 'utf8');

test('biblioteca estragada nunca é reescrita nem lembrada', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    const root = await navigator.storage.getDirectory();
    const h = await root.getFileHandle('bib.rider-lib', { create: true });
    const wr = await (h as any).createWritable(); await wr.write('{estragado'); await wr.close();
    (window as any).showOpenFilePicker = async () => [h];
  });
  await page.getByRole('button', { name: 'Abrir biblioteca…' }).click();
  await expect(page.getByRole('alert')).toContainText('danificado');
  await page.getByRole('button', { name: 'Bateria', exact: true }).click();
  await page.locator('.inspector').getByRole('button', { name: 'Guardar na biblioteca' }).click();
  await page.waitForTimeout(300);
  const text = await page.evaluate(async () => {
    const root = await navigator.storage.getDirectory();
    return (await (await root.getFileHandle('bib.rider-lib')).getFile()).text();
  });
  expect(text).toBe('{estragado');
  await page.reload();
  await page.waitForTimeout(500);
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('editar o nome e clicar noutro objeto grava no objeto certo', async ({ page }) => {
  await newRider(page, 'Teste', 10, 5);
  await page.getByRole('button', { name: 'Bateria', exact: true }).click();
  await page.getByLabel('X (m)').fill('2'); await page.getByLabel('X (m)').press('Enter');
  await page.getByRole('button', { name: 'Amp Baixo', exact: true }).click();
  await page.getByLabel('X (m)').fill('8'); await page.getByLabel('X (m)').press('Enter');
  await page.getByLabel('Nome', { exact: true }).fill('Amp do Zé');
  const p = await stagePoint(page, 2, 2.5);
  await page.mouse.click(p.x, p.y);
  await expect(page.getByLabel('Nome', { exact: true })).toHaveValue('Bateria');
  const labels = await page.locator('[data-plot] [data-id] text').allTextContents();
  expect(labels).toContain('Amp do Zé');
  expect(labels).toContain('Bateria');
});

async function stubSave(page: any) {
  await page.addInitScript(() => {
    const w = window as any; w.__writes = []; w.__text = '';
    const handle = (name: string) => ({
      kind: 'file', name, getFile: async () => new File([w.__text], name),
      createWritable: async () => ({ write: async (d: string) => { w.__writes.push(d); }, close: async () => {} }),
      queryPermission: async () => 'granted', requestPermission: async () => 'granted',
    });
    w.showOpenFilePicker = async () => [handle('brasil.rider')];
  });
}

test('Ctrl+S e fechar contam com o campo a ser editado', async ({ page }) => {
  await stubSave(page);
  await page.goto('/');
  await page.evaluate((t) => { (window as any).__text = t; }, brasil);
  await page.getByRole('button', { name: 'Abrir', exact: true }).click();
  await expect(page.locator('.toolbar .title')).toHaveText('Brasil Show');
  await page.getByRole('button', { name: 'Textos', exact: true }).click();
  await page.getByLabel('Nome da banda (no rider)').fill('Sem Enter');
  const prevented = await page.evaluate(() => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; });
  expect(prevented).toBe(true);
  await page.getByLabel('Contacto (final da página de monição)').fill('Outro contacto');
  await page.keyboard.press('Control+s');
  await expect.poll(() => page.evaluate(() => (window as any).__writes.length)).toBe(1);
  const saved = JSON.parse(await page.evaluate(() => (window as any).__writes[0]));
  expect(saved.band.name).toBe('Sem Enter');
  expect(saved.texts.contact).toBe('Outro contacto');
});

test('Backspace num botão não apaga o objeto selecionado', async ({ page }) => {
  await newRider(page, 'Teste', 10, 5);
  await page.getByRole('button', { name: 'Bateria', exact: true }).click();
  await page.getByRole('button', { name: 'Bateria', exact: true }).press('Backspace');
  await expect(page.locator('[data-plot] [data-id]')).toHaveCount(1);
});

test('logo em SVG é aceite e rasterizado', async ({ page }) => {
  await newRider(page, 'Teste', 10, 5);
  await page.getByRole('button', { name: 'Textos', exact: true }).click();
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="1000"><rect width="2000" height="1000" fill="red"/></svg>';
  const input = page.getByLabel('Escolher logo');
  await input.setInputFiles({ name: 'logo.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(svg) });
  const img = page.getByAltText('Logo da banda');
  await expect(img).toHaveAttribute('src', /^data:image\/png/);
  expect(await img.evaluate((i: HTMLImageElement) => [i.naturalWidth, i.naturalHeight])).toEqual([600, 300]);
  await expect(input).toHaveValue('');
});
