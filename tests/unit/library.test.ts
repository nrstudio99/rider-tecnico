import { instantiate, toLibraryItem } from '../../src/library/library';
import { serializeLibrary, parseLibrary } from '../../src/io/libraryFile';
import { obj, rows } from './helpers';
import type { Musician } from '../../src/model/types';

const m: Musician = { id: 'm1', name: 'Virgílio Marujo', role: 'Bateria', initials: 'VM', monitorType: 'Auscultador', monitorObs: '', ownMixer: true, section: 'Bateria' };
const drums = obj('o1', { kind: 'drums', label: 'Bateria', w: 2, d: 2, section: 'Bateria', channelGroup: 'Drums', channels: rows('k', 3), power: [{ count: 1, description: '' }], stands: 0, musicianId: 'm1' });

describe('library', () => {
  it('instantiate dá ids novos e não partilha', () => {
    const item = toLibraryItem(drums, m, 'Bateria Virgílio');
    const a = instantiate(item, 1, 1);
    const b = instantiate(item, 3, 1);
    expect(a.object.id).not.toBe(b.object.id);
    const ids = [...a.object.channels, ...b.object.channels].map((c) => c.id);
    expect(new Set(ids).size).toBe(6);
    expect(a.musician!.id).not.toBe(b.musician!.id);
    expect(a.object.musicianId).toBe(a.musician!.id);
  });
  it('cópia profunda', () => {
    const item = toLibraryItem(drums, m, 'Bateria Virgílio');
    const a = instantiate(item, 1, 1);
    a.object.channels[0].instrument = 'Alterado';
    a.object.power[0].count = 9;
    expect(item.object.channels[0].instrument).toBe('k 1');
    expect(item.object.power[0].count).toBe(1);
  });
  it('preserva dados', () => {
    const a = instantiate(toLibraryItem(drums, m, 'X'), 4, 2);
    expect(a.object).toMatchObject({ x: 4, y: 2, w: 2, d: 2, section: 'Bateria', channelGroup: 'Drums', stands: 0, power: [{ count: 1, description: '' }] });
    expect(a.object.channels.map((c) => c.instrument)).toEqual(['k 1', 'k 2', 'k 3']);
    expect(a.musician).toMatchObject({ name: 'Virgílio Marujo', ownMixer: true });
  });
  it('sem músico', () => {
    const a = instantiate(toLibraryItem(drums, null, 'X'), 0, 0);
    expect(a.musician).toBeNull();
    expect(a.object.musicianId).toBeNull();
  });
  it('ficheiro de biblioteca', () => {
    const lib = { format: 'rider-lib' as const, version: 1 as const, items: [toLibraryItem(drums, m, 'X')], musicians: [] };
    expect(parseLibrary(serializeLibrary(lib))).toEqual(lib);
    expect(() => parseLibrary(JSON.stringify({ ...lib, version: 2 }))).toThrowError('Esta biblioteca foi criada numa versão mais recente da app.');
    expect(() => parseLibrary('nope')).toThrowError('O ficheiro está danificado ou não é uma biblioteca.');
  });
});
