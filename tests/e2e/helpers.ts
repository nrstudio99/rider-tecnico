import type { Page } from '@playwright/test';

export async function newRider(page: Page, name: string, w: number, d: number) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Novo' }).click();
  await page.getByLabel('Nome da banda', { exact: true }).fill(name);
  await page.getByLabel('Boca de cena (m)', { exact: true }).fill(String(w));
  await page.getByLabel('Fundo (m)', { exact: true }).fill(String(d));
  await page.getByRole('button', { name: 'Criar', exact: true }).click();
}

/** Converte metros do palco em coordenadas do ecrã. */
export async function stagePoint(page: Page, x: number, y: number) {
  return page.locator('[data-plot]').first().evaluate((svg: SVGSVGElement, [x, y]) => {
    const p = svg.createSVGPoint(); p.x = x; p.y = y;
    const s = p.matrixTransform(svg.getScreenCTM()!);
    return { x: s.x, y: s.y };
  }, [x, y] as const);
}
