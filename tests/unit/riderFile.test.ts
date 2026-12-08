import { newRider } from '../../src/model/defaults';
import { serializeRider, parseRider, RiderFileError } from '../../src/io/riderFile';
import type { RiderDoc } from '../../src/model/types';

function sample(): RiderDoc {
  const doc = newRider('Brasil Show', 10, 5);
  doc.musicians.push({ id: 'm1', name: 'Virgílio Marujo', role: 'Bateria', initials: 'VM', monitorType: 'Auscultador', monitorObs: 'XLR Line (Mixer própria)', ownMixer: true, section: 'Bateria' });
  doc.objects.push({ id: 'o1', kind: 'drums', label: 'Bateria', x: 1, y: 1, w: 2, d: 2, h: 0, rotation: 0, musicianId: 'm1', section: 'Bateria', channelGroup: 'Drums',
    channels: [{ id: 'r1', instrument: 'Bombo (In)', mic: 'Mic', stand: 'Tripé' }], power: [{ count: 1, description: '' }], stands: 0 });
  doc.channelOrder = ['r1'];
  doc.auxOrder = ['m1'];
  return doc;
}

describe('riderFile', () => {
  it('roundtrip', () => {
    const doc = sample();
    expect(parseRider(serializeRider(doc))).toEqual(doc);
  });
  it('rejeita JSON inválido', () => {
    expect(() => parseRider('{oops')).toThrowError(new RiderFileError('O ficheiro está danificado ou não é um rider.'));
  });
  it('rejeita outro formato', () => {
    expect(() => parseRider('{"format":"x"}')).toThrowError('O ficheiro está danificado ou não é um rider.');
  });
  it('rejeita versão futura', () => {
    const d = { ...sample(), version: 2 };
    expect(() => parseRider(JSON.stringify(d))).toThrowError('Este rider foi criado numa versão mais recente da app.');
  });
  it('channelOrder coerente', () => {
    const doc = sample();
    doc.objects[0].channels.push({ id: 'r2', instrument: 'Bombo (Out)', mic: 'Mic', stand: 'Tripé' });
    doc.channelOrder = ['ghost', 'r1'];
    expect(parseRider(JSON.stringify(doc)).channelOrder).toEqual(['r1', 'r2']);
  });
});

describe('riderFile: estrutura interna', () => {
  it('preenche campos em falta com valores por omissão', () => {
    const raw = JSON.parse(serializeRider(sample()));
    delete raw.objects[0].power;
    delete raw.texts.monitorNotes;
    delete raw.musicians[0].ownMixer;
    const d = parseRider(JSON.stringify(raw));
    expect(d.objects[0].power).toEqual([]);
    expect(d.texts.monitorNotes).toBe('');
    expect(d.musicians[0].ownMixer).toBe(false);
  });
  it('tipos errados dão a mensagem de ficheiro danificado', () => {
    const raw = JSON.parse(serializeRider(sample()));
    raw.objects[0].channels = 'x';
    expect(() => parseRider(JSON.stringify(raw))).toThrowError('O ficheiro está danificado ou não é um rider.');
    const raw2 = JSON.parse(serializeRider(sample()));
    raw2.objects[0].x = 'longe';
    expect(() => parseRider(JSON.stringify(raw2))).toThrowError('O ficheiro está danificado ou não é um rider.');
  });
});

describe('riderFile: desvios dos textos', () => {
  it('guarda e lê os desvios; valores inválidos dão ficheiro danificado', () => {
    const d = sample(); d.objects[0].offsets = { person: [0.5, -0.25] };
    expect(parseRider(serializeRider(d)).objects[0].offsets).toEqual({ person: [0.5, -0.25] });
    const raw = JSON.parse(serializeRider(d)); raw.objects[0].offsets = { label: ['a', 1] };
    expect(() => parseRider(JSON.stringify(raw))).toThrowError('O ficheiro está danificado ou não é um rider.');
  });
});
