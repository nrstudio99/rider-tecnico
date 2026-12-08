import { test, expect } from '@playwright/test';

test('volta a abrir sem rede depois da primeira visita', async ({ page, context }) => {
  await page.goto('http://localhost:4179/');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Novo', exact: true })).toBeVisible();
  await context.setOffline(false);
});
