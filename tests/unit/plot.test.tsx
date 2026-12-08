import { render } from '@testing-library/preact';
import { readFileSync } from 'node:fs';
import { PlotSvg } from '../../src/ui/plot/PlotSvg';
import { parseRider } from '../../src/io/riderFile';

const brasil = () => parseRider(readFileSync('tests/fixtures/brasil-show.rider', 'utf8'));

describe('PlotSvg', () => {
  it('mostra as vias de cada objeto', () => {
    const { container } = render(<PlotSvg doc={brasil()} mode="print" />);
    const texts = [...container.querySelectorAll('text')].map((t) => t.textContent);
    expect(texts).toContain('1–14');
    expect(texts).toContain('25–30');
    expect(texts).toContain('34');
  });
  it('escala em metros', () => {
    const { container } = render(<PlotSvg doc={brasil()} mode="print" />);
    const stage = container.querySelector('[data-stage]')!;
    expect(stage.getAttribute('width')).toBe('10');
    expect(stage.getAttribute('height')).toBe('5');
  });
  it('objeto fora do palco marcado em modo edição', () => {
    const d = brasil();
    d.stage = { width: 4, depth: 3 };
    const { container } = render(<PlotSvg doc={d} mode="edit" />);
    expect(container.querySelectorAll('[data-outside="true"]').length).toBeGreaterThan(0);
    const { container: p } = render(<PlotSvg doc={d} mode="print" />);
    expect(p.querySelectorAll('[data-outside="true"]').length).toBe(0);
  });
});

describe('PlotSvg: músicos', () => {
  it('mostra o nome do músico junto às iniciais no papel', () => {
    const { container } = render(<PlotSvg doc={brasil()} mode="print" />);
    const texts = [...container.querySelectorAll('text')].map((t) => t.textContent);
    expect(texts).toContain('Virgílio');
    expect(texts).toContain('Cláudia');
  });
});

describe('PlotSvg: instrumentos sem amplificador', () => {
  it('baixo e guitarra em DI desenham uma caixa DI', async () => {
    const { obj, doc } = await import('./helpers');
    const d = doc([obj('b', { kind: 'bass', label: 'Baixo' }), obj('g', { kind: 'guitar', label: 'Guitarra', x: 4 })]);
    const { container } = render(<PlotSvg doc={d} mode="print" />);
    const texts = [...container.querySelectorAll('text')].map((t) => t.textContent);
    expect(texts.filter((t) => t === 'DI')).toHaveLength(2);
  });
});

describe('PlotSvg: textos movidos', () => {
  it('o nome do objeto desloca-se com o desvio guardado', async () => {
    const { obj, doc } = await import('./helpers');
    const a = render(<PlotSvg doc={doc([obj('a', { label: 'Amp', x: 5, y: 2 })])} mode="print" />);
    const b = render(<PlotSvg doc={doc([obj('a', { label: 'Amp', x: 5, y: 2, offsets: { label: [1, 0.5] } })])} mode="print" />);
    const pos = (c: Element) => { const t = [...c.querySelectorAll('text')].find((t) => t.textContent === 'Amp')!; return [Number(t.getAttribute('x')), Number(t.getAttribute('y'))]; };
    const [x0, y0] = pos(a.container), [x1, y1] = pos(b.container);
    expect(x1 - x0).toBeCloseTo(1); expect(y1 - y0).toBeCloseTo(0.5);
  });
});
