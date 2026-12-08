import { buildChannelList, channelRangesByObject, insertObjectRows } from '../../src/rider/channels';
import { doc, obj, rows } from './helpers';

describe('channels', () => {
  it('numera pela channelOrder', () => {
    const d = doc([obj('o', { channels: [{ id: 'a', instrument: 'a', mic: '', stand: '' }, { id: 'b', instrument: 'b', mic: '', stand: '' }, { id: 'c', instrument: 'c', mic: '', stand: '' }] })]);
    d.groupHeaders = false;
    d.channelOrder = ['b', 'a', 'c'];
    const lines = buildChannelList(d);
    expect(lines.map((l) => l.type === 'row' && [l.via, l.instrument])).toEqual([[1, 'b'], [2, 'a'], [3, 'c']]);
  });

  it('cabeçalhos por mudança de grupo', () => {
    const d = doc([obj('dr', { channelGroup: 'Drums', channels: rows('k', 2) }), obj('pc', { channelGroup: 'Percussão', channels: rows('p', 1) })]);
    d.looseRows = [{ id: 't', instrument: 'Talkback', mic: 'SM58', stand: 'Tripé', group: '' }];
    d.channelOrder.push('t');
    const lines = buildChannelList(d);
    expect(lines.map((l) => (l.type === 'header' ? `#${l.group}` : l.via))).toEqual(['#Drums', 1, 2, '#Percussão', 3, '#', 4]);
    d.groupHeaders = false;
    expect(buildChannelList(d).every((l) => l.type === 'row')).toBe(true);
  });

  it('intervalos por objeto', () => {
    const big = obj('dr', { channels: rows('k', 14) });
    const keys = obj('ky', { channels: rows('y', 3) });
    const voz = obj('vz', { channels: rows('v', 1) });
    const empty = obj('e');
    const d = doc([big, keys, voz, empty]);
    // keys: 15,16 e depois 18 (voz no meio)
    d.channelOrder = [...rows('k', 14).map((r) => r.id), 'y1', 'y2', 'v1', 'y3'];
    const m = channelRangesByObject(d);
    expect(m.get('dr')).toBe('1–14');
    expect(m.get('ky')).toBe('15–16, 18');
    expect(m.get('vz')).toBe('17');
    expect(m.has('e')).toBe(false);
  });

  it('insertObjectRows entra no fim do seu grupo', () => {
    const d = doc([obj('m1', { channelGroup: 'Metais', channels: rows('t', 1) }), obj('vz', { channelGroup: 'Vozes', channels: rows('v', 1) })]);
    const novo = obj('m2', { channelGroup: 'Metais', channels: rows('s', 1) });
    d.objects.push(novo);
    expect(insertObjectRows(d, novo)).toEqual(['t1', 's1', 'v1']);
    const outro = obj('x', { channelGroup: 'Outro', channels: rows('x', 1) });
    d.objects.push(outro);
    expect(insertObjectRows(d, outro)).toEqual(['t1', 'v1', 'x1']);
  });
});
