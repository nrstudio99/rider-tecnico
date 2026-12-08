import { test, expect } from '@playwright/test';
import { newRider } from './helpers';

test('vias do objeto, ordem global, etiqueta e biblioteca', async ({ page }) => {
  await newRider(page, 'Teste', 10, 5);
  await page.getByRole('button', { name: 'Bateria', exact: true }).click();
  const insp = page.locator('.inspector');
  await insp.getByRole('button', { name: 'Acrescentar via' }).click();
  await insp.getByLabel('Instrumento 1').fill('Bombo (In)');
  await insp.getByLabel('MIC/D.I. 1').fill('Mic');
  await insp.getByLabel('Tripé/Obs. 1').fill('Tripé');
  await insp.getByRole('button', { name: 'Acrescentar via' }).click();
  await insp.getByLabel('Instrumento 2').fill('Tarola');
  await insp.getByLabel('Instrumento 2').press('Tab');
  await expect(page.locator('[data-plot] text', { hasText: '1–2' })).toHaveCount(1);

  // guardar na biblioteca antes de mudar de separador
  await insp.getByRole('button', { name: 'Guardar na biblioteca' }).click();
  await expect(page.locator('.library-item')).toHaveCount(1);

  await page.getByRole('button', { name: 'Vias', exact: true }).click();
  const rows = page.locator('.channel-order tbody tr.row');
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toContainText('Bombo (In)');
  await rows.nth(1).getByRole('button', { name: 'Subir' }).click();
  await expect(rows.nth(0)).toContainText('Tarola');
  await expect(rows.nth(0).locator('td').first()).toHaveText('1');

  await page.getByRole('button', { name: 'Palco', exact: true }).click();
  await page.locator('.library-item').first().getByRole('button', { name: 'Pôr no palco' }).click();
  await expect(page.locator('[data-plot] [data-id]')).toHaveCount(2);
  await expect(page.locator('[data-plot] text', { hasText: '3–4' })).toHaveCount(1);
});

test('músicos e monição', async ({ page }) => {
  await newRider(page, 'Teste', 10, 5);
  await page.getByRole('button', { name: 'Monição', exact: true }).click();
  await page.getByRole('button', { name: 'Acrescentar músico' }).click();
  await page.getByLabel('Nome 1').fill('Virgílio');
  await page.getByLabel('Função 1').fill('Bateria');
  await page.getByLabel('Função 1').press('Tab');
  await page.getByLabel('Mixer própria 1').check();
  await expect(page.locator('.iem-note')).toContainText('exceto para a Bateria dado terem mixer própria');
});
