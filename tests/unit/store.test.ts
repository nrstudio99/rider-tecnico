import { createStore, isOutsideStage } from '../../src/state/store';
import { doc, obj, rows } from './helpers';

describe('store', () => {
  it('moveObject encaixa a 0,1 m', () => {
    const s = createStore(doc([obj('o')]));
    s.moveObject('o', 1.234, 2.06);
    const o = s.getState().doc.objects[0];
    expect([o.x, o.y]).toEqual([1.2, 2.1]);
  });

  it('removeMusician deixa objetos sem músico e tira do auxOrder', () => {
    const d = doc([obj('a', { musicianId: 'm' }), obj('b', { musicianId: 'm' })]);
    d.musicians = [{ id: 'm', name: 'X', role: 'Baixo', initials: 'X', monitorType: 'In Ear', monitorObs: '', ownMixer: false, section: '' }];
    d.auxOrder = ['m'];
    const s = createStore(d);
    s.removeMusician('m');
    const st = s.getState().doc;
    expect(st.objects.map((o) => o.musicianId)).toEqual([null, null]);
    expect(st.auxOrder).toEqual([]);
    expect(st.musicians).toEqual([]);
  });

  it('reduzir palco não mexe nos objetos', () => {
    const s = createStore(doc([obj('o', { x: 8, y: 2 })]));
    s.setStage(6, 4);
    const st = s.getState().doc;
    expect(st.objects[0].x).toBe(8);
    expect(isOutsideStage(st.objects[0], st.stage)).toBe(true);
    expect(isOutsideStage({ ...st.objects[0], x: 3 }, st.stage)).toBe(false);
  });

  it('isOutsideStage considera a rotação', () => {
    const o = obj('o', { x: 1, y: 1, w: 2, d: 0.2, rotation: 0 });
    expect(isOutsideStage(o, { width: 10, depth: 5 })).toBe(false);
    expect(isOutsideStage({ ...o, rotation: 90 }, { width: 10, depth: 5 })).toBe(false);
    expect(isOutsideStage({ ...o, y: 0.5, rotation: 90 }, { width: 10, depth: 5 })).toBe(true);
  });

  it('removeObject tira as linhas e addObject sem vias não mexe', () => {
    const s = createStore(doc([obj('dr', { channels: rows('k', 2) }), obj('v', { channels: rows('v', 1) })]));
    s.removeObject('dr');
    expect(s.getState().doc.channelOrder).toEqual(['v1']);
    s.addObject('drums', 2, 2);
    expect(s.getState().doc.channelOrder).toEqual(['v1']);
    expect(s.getState().doc.objects).toHaveLength(2);
  });

  it('addMusician vai para o fim do auxOrder', () => {
    const s = createStore(doc());
    const id = s.addMusician({ name: 'Nuno', role: 'Keys 1' });
    expect(s.getState().doc.auxOrder).toEqual([id]);
  });

  it('dirty', () => {
    const s = createStore(doc([obj('o')]));
    expect(s.getState().dirty).toBe(false);
    s.updateObject('o', { label: 'Novo' });
    expect(s.getState().dirty).toBe(true);
    s.markSaved();
    expect(s.getState().dirty).toBe(false);
  });

  it('addLooseRow e updateRow', () => {
    const s = createStore(doc());
    const id = s.addLooseRow('');
    s.updateRow(id, { instrument: 'Talkback' });
    expect(s.getState().doc.looseRows[0].instrument).toBe('Talkback');
    expect(s.getState().doc.channelOrder).toEqual([id]);
    s.removeRow(id);
    expect(s.getState().doc.channelOrder).toEqual([]);
  });
});

describe('store: biblioteca', () => {
  it('pôr da biblioteca reutiliza o músico com o mesmo nome e função', async () => {
    const { toLibraryItem } = await import('../../src/library/library');
    const m = { id: 'm', name: 'Virgílio', role: 'Bateria', initials: 'VM', monitorType: 'In Ear', monitorObs: '', ownMixer: false, section: '' };
    const item = toLibraryItem(obj('dr', { musicianId: 'm' }), m, 'Bateria (Virgílio)');
    const d = doc();
    d.musicians = [m]; d.auxOrder = ['m'];
    const s = createStore(d);
    s.addFromLibrary(item, 1, 1);
    s.addFromLibrary(item, 3, 1);
    const st = s.getState().doc;
    expect(st.musicians).toHaveLength(1);
    expect(st.auxOrder).toEqual(['m']);
    expect(st.objects.map((o) => o.musicianId)).toEqual(['m', 'm']);
  });
});

describe('store: mudar o tipo de objeto', () => {
  it('Amp Baixo passa a Baixo (DI) mantendo vias, posição e nome personalizado', () => {
    const s = createStore(doc());
    const id = s.addObject('bassAmp', 3, 2);
    s.addObjectRow(id, { instrument: 'Baixo' });
    s.changeKind(id, 'bass');
    const o = s.getState().doc.objects[0];
    expect(o.kind).toBe('bass');
    expect(o.label).toBe('Baixo');
    expect([o.x, o.y]).toEqual([3, 2]);
    expect(o.channels.map((c) => c.instrument)).toEqual(['Baixo']);
    s.updateObject(id, { label: 'Baixo do Mário' });
    s.changeKind(id, 'bassAmp');
    expect(s.getState().doc.objects[0].label).toBe('Baixo do Mário');
  });
});

describe('store: mover textos', () => {
  it('guarda o desvio do nome, do músico e das vias, e repõe', () => {
    const s = createStore(doc());
    const id = s.addObject('bassAmp', 3, 2);
    s.setOffset(id, 'label', 0.53, -0.21);
    s.setOffset(id, 'badge', 1, 0);
    expect(s.getState().doc.objects[0].offsets).toEqual({ label: [0.55, -0.2], badge: [1, 0] });
    s.resetOffsets(id);
    expect(s.getState().doc.objects[0].offsets).toEqual({});
  });
});
