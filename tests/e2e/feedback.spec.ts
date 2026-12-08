import { test, expect } from '@playwright/test';
import { newRider, stagePoint } from './helpers';

test('arrastar o nome de um objeto sem mover o objeto', async ({ page }) => {
  await newRider(page, 'Teste', 10, 5);
  await page.getByRole('button', { name: 'Amp Baixo', exact: true }).click();
  const label = page.locator('[data-plot] [data-text="label"]');
  const box = (await label.boundingBox())!;
  const to = await stagePoint(page, 7, 4);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByLabel('X (m)')).toHaveValue('5');
  const after = (await label.boundingBox())!;
  expect(after.x).toBeGreaterThan(box.x + 50);
  await page.getByRole('button', { name: 'Repor textos' }).click();
  await expect.poll(async () => (await label.boundingBox())!.x).toBeCloseTo(box.x, 0);
});

test('colar 14 vias de uma vez', async ({ page }) => {
  await newRider(page, 'Teste', 10, 5);
  await page.getByRole('button', { name: 'Bateria', exact: true }).click();
  const insp = page.locator('.inspector');
  await insp.getByRole('button', { name: 'Colar várias vias…' }).click();
  const lines = Array.from({ length: 14 }, (_, i) => `${i + 1}\tPeça ${i + 1}\tMic ${i + 1}\t`).join('\n');
  await insp.getByLabel('Vias a colar').fill(lines);
  await insp.getByRole('button', { name: 'Acrescentar 14 vias' }).click();
  await expect(insp.getByLabel('Instrumento 14')).toHaveValue('Peça 14');
  await expect(insp.getByLabel('MIC/D.I. 1', { exact: true })).toHaveValue('Mic 1');
  await expect(page.locator('[data-plot] text', { hasText: '1–14' })).toHaveCount(1);
});

test('baixo sem amp e trocar o tipo de um amp para DI', async ({ page }) => {
  await newRider(page, 'Teste', 10, 5);
  await page.getByRole('button', { name: 'Baixo (DI)', exact: true }).click();
  await expect(page.locator('[data-plot] text', { hasText: /^DI$/ })).toHaveCount(1);
  await page.getByRole('button', { name: 'Amp Guitarra', exact: true }).click();
  await page.getByLabel('Tipo').selectOption({ label: 'Guitarra (DI)' });
  await expect(page.locator('[data-plot] text', { hasText: /^DI$/ })).toHaveCount(2);
  await expect(page.getByLabel('Nome', { exact: true })).toHaveValue('Guitarra');
});
