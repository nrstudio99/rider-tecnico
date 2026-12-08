import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const brasil = readFileSync('tests/fixtures/brasil-show.rider', 'utf8');

async function stubPickers(page: Page) {
  await page.addInitScript(() => {
    const w = window as any;
    w.__writes = []; w.__saveCalls = 0; w.__nextOpen = { name: 'x.rider', text: '' };
    const handle = (name: string, getText: () => string) => ({
      kind: 'file', name,
      getFile: async () => new File([getText()], name),
      createWritable: async () => ({ write: async (d: string) => { w.__writes.push({ name, data: d }); }, close: async () => {} }),
      queryPermission: async () => 'granted', requestPermission: async () => 'granted',
    });
    w.showOpenFilePicker = async () => { const n = { ...w.__nextOpen }; return [handle(n.name, () => n.text)]; };
    w.showSaveFilePicker = async (o: any) => { w.__saveCalls++; return handle(o?.suggestedName ?? 'novo.rider', () => ''); };
  });
}

async function openText(page: Page, name: string, text: string) {
  await page.evaluate(([n, t]) => { (window as any).__nextOpen = { name: n, text: t }; }, [name, text]);
  await page.getByRole('button', { name: 'Abrir', exact: true }).click();
}

test('abrir, guardar no mesmo ficheiro e recusar ficheiro estragado', async ({ page }) => {
  await stubPickers(page);
  await page.goto('/');
  await openText(page, 'brasil.rider', brasil);
  await expect(page.locator('.toolbar .title')).toHaveText('Brasil Show');

  await page.getByRole('button', { name: 'Textos', exact: true }).click();
  await page.getByLabel('Nome da banda (no rider)').fill('Brasil Show 2026');
  await page.getByLabel('Nome da banda (no rider)').press('Enter');
  await expect(page.locator('.toolbar .title')).toHaveText('Brasil Show 2026 •');

  const prevented = await page.evaluate(() => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; });
  expect(prevented).toBe(true);

  await page.getByRole('button', { name: 'Guardar', exact: true }).click();
  await expect(page.locator('.toolbar .title')).toHaveText('Brasil Show 2026');
  const writes = await page.evaluate(() => (window as any).__writes);
  expect(writes.at(-1).name).toBe('brasil.rider');
  expect(JSON.parse(writes.at(-1).data).band.name).toBe('Brasil Show 2026');
  expect(await page.evaluate(() => (window as any).__saveCalls)).toBe(0);

  await openText(page, 'mau.rider', '{oops');
  await expect(page.getByRole('alert')).toHaveText(/O ficheiro está danificado ou não é um rider\./);
  await expect(page.locator('.toolbar .title')).toHaveText('Brasil Show 2026');
});

test('logo grande é reduzido a 600 px', async ({ page }) => {
  await page.goto('/');
  const size = await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 4000; c.height = 2000;
    c.getContext('2d')!.fillRect(0, 0, 10, 10);
    const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), 'image/png'));
    const { downscaleLogo } = await import(/* @vite-ignore */ '/src/io/logo.ts' as string);
    const url = await downscaleLogo(blob);
    const img = new Image(); img.src = url; await img.decode();
    return [img.naturalWidth, img.naturalHeight, url.slice(0, 15)];
  });
  expect(size).toEqual([600, 300, 'data:image/png;']);
});
