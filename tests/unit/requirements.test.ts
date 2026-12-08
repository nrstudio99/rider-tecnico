import { buildRequirements, formatPower, formatMeters } from '../../src/rider/requirements';
import { doc, obj, rows } from './helpers';

describe('requirements', () => {
  it('estrados agrupados por secção e medidas', () => {
    const d = doc([obj('r1', { kind: 'riser', section: 'Metais', w: 2, d: 2, h: 0.5 }), obj('r2', { kind: 'riser', section: 'Metais', w: 2, d: 2, h: 0.5 }),
      obj('r3', { kind: 'riser', section: 'Bateria', w: 2, d: 2, h: 0.5 })]);
    const r = buildRequirements(d);
    expect(r.risers).toContainEqual({ section: 'Metais', count: 2, w: 2, d: 2, h: 0.5 });
    expect(r.risers).toContainEqual({ section: 'Bateria', count: 1, w: 2, d: 2, h: 0.5 });
    expect(r.stage).toEqual({ width: 10, depth: 5 });
  });

  it('corrente soma por secção e descrição', () => {
    const p = [{ count: 1, description: '(tablet)' }];
    const d = doc([obj('t', { kind: 'horn', section: 'Metais', power: p }), obj('tb', { kind: 'horn', section: 'Metais', power: p }), obj('s', { kind: 'horn', section: 'Metais', power: p })]);
    const metais = buildRequirements(d).power.find((x) => x.section === 'Metais')!;
    expect(metais.lines).toEqual([{ count: 3, description: '(tablet)' }]);
    expect(formatPower(metais.lines[0])).toBe('3 pontos de energia (tablet)');
  });

  it('descrições diferentes ficam separadas', () => {
    const d = doc([obj('g', { section: 'Guitarra 1', power: [{ count: 1, description: 'Amp' }, { count: 1, description: 'pedaleira' }] })]);
    const g = buildRequirements(d).power[0];
    expect(g.lines.map(formatPower)).toEqual(['1 ponto de energia Amp', '1 ponto de energia pedaleira']);
  });

  it('estantes', () => {
    const d = doc([obj('a', { section: 'Metais', stands: 2 }), obj('b', { section: 'Metais', stands: 1 }), obj('c', { section: 'Guitarra', stands: 1 }), obj('z', { section: 'Baixo', stands: 0 })]);
    expect(buildRequirements(d).others).toEqual([{ section: 'Metais', text: '3 estantes' }, { section: 'Guitarra', text: '1 estante' }]);
  });

  it('ordem das secções segue a lista de vias', () => {
    const d = doc([obj('v', { section: 'Cantores', channels: rows('v', 1), stands: 1 }), obj('dr', { section: 'Bateria', channels: rows('k', 1), stands: 1 }), obj('x', { section: 'Sem vias', stands: 1 })]);
    d.channelOrder = ['k1', 'v1'];
    expect(buildRequirements(d).others.map((o) => o.section)).toEqual(['Bateria', 'Cantores', 'Sem vias']);
  });

  it('formatMeters', () => {
    expect(formatMeters(0.5)).toBe('0,5');
    expect(formatMeters(2)).toBe('2');
    expect(formatMeters(1.25)).toBe('1,25');
  });
});
