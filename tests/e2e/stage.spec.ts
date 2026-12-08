import { test, expect } from '@playwright/test';
import { newRider, stagePoint } from './helpers';

test('colocar, mover e marcar fora do palco', async ({ page }) => {
  await newRider(page, 'Teste', 10, 5);
  const target = await stagePoint(page, 3, 2);
  await page.getByRole('button', { name: 'Bateria', exact: true }).dragTo(page.locator('[data-stage]'), { targetPosition: { x: 10, y: 10 } });
  await expect(page.locator('[data-plot] [data-id]')).toHaveCount(1);
  // posição escrita no inspetor
  await page.getByLabel('X (m)').fill('3');
  await page.getByLabel('X (m)').press('Enter');
  await page.getByLabel('Y (m)').fill('2');
  await page.getByLabel('Y (m)').press('Enter');
  // arrastar 1 m para a direita
  const from = await stagePoint(page, 3, 2);
  const to = await stagePoint(page, 4, 2);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move((from.x + to.x) / 2, to.y, { steps: 5 });
  await page.mouse.move(to.x, to.y, { steps: 5 });
  await page.mouse.up();
  await expect(page.getByLabel('X (m)')).toHaveValue('4');
  expect(target).toBeTruthy();
  // reduzir o palco (desselecionar clicando no palco vazio)
  const empty = await stagePoint(page, 8, 4);
  await page.mouse.click(empty.x, empty.y);
  await page.getByLabel('Palco: boca de cena (m)').fill('3');
  await page.getByLabel('Palco: boca de cena (m)').press('Enter');
  await expect(page.locator('[data-plot] [data-outside="true"]')).toHaveCount(1);
});
