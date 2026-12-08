import { buildMonitorTable, buildIemNote } from '../../src/rider/monitors';
import { doc } from './helpers';
import type { Musician } from '../../src/model/types';

const mus = (id: string, p: Partial<Musician>): Musician => ({ id, name: '', role: '', initials: '', monitorType: 'In Ear', monitorObs: '', ownMixer: false, section: '', ...p });

describe('monitors', () => {
  it('ordem dos AUX segue auxOrder', () => {
    const d = doc();
    d.musicians = [mus('a', { name: 'Virgílio Marujo', role: 'Bateria', monitorType: 'Auscultador', monitorObs: 'XLR Line (Mixer própria)' }), mus('b', { name: 'Mário Martins', role: 'Baixo' })];
    d.auxOrder = ['b', 'ghost', 'a'];
    expect(buildMonitorTable(d)).toEqual([
      { aux: 'AUX 1', musician: 'Mário Martins – Baixo', type: 'In Ear', obs: '' },
      { aux: 'AUX 2', musician: 'Virgílio Marujo – Bateria', type: 'Auscultador', obs: 'XLR Line (Mixer própria)' },
    ]);
  });
  it('músico sem nome mostra só a função', () => {
    const d = doc();
    d.musicians = [mus('p', { role: 'Percussão' })];
    d.auxOrder = ['p'];
    expect(buildMonitorTable(d)[0].musician).toBe('Percussão');
  });
  it('nota IEM com mixers próprias', () => {
    const d = doc();
    d.musicians = [mus('a', { role: 'Bateria', ownMixer: true }), mus('b', { role: 'Baixo' }), mus('c', { role: 'Keys 1', ownMixer: true })];
    d.auxOrder = ['a', 'b', 'c'];
    expect(buildIemNote(d)).toBe('Os in ears são trazidos pelos próprios músicos. A empresa de som deverá fornecer os sistemas IEM, exceto para a Bateria e Keys 1 dado terem mixer própria.');
  });
  it('nota IEM sem mixers próprias', () => {
    const d = doc();
    d.musicians = [mus('b', { role: 'Baixo' })];
    d.auxOrder = ['b'];
    expect(buildIemNote(d)).toBe('Os in ears são trazidos pelos próprios músicos. A empresa de som deverá fornecer os sistemas IEM.');
  });
});
