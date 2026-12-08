// Gera tests/fixtures/brasil-show.rider a partir do rider Brasil Show (PDF). Contacto fictício.
import { writeFileSync } from 'node:fs';
let n = 0;
const id = (p) => `${p}${++n}`;
const row = (instrument, mic, stand = '') => ({ id: id('r'), instrument, mic, stand });
const mus = (name, role, initials, extra = {}) => ({ id: id('m'), name, role, initials, monitorType: 'In Ear', monitorObs: '', ownMixer: false, section: '', ...extra });
const obj = (kind, label, x, y, w, d, extra = {}) => ({ id: id('o'), kind, label, x, y, w, d, h: 0, rotation: 0, musicianId: null, section: '', channelGroup: '', channels: [], power: [], stands: 0, ...extra });

const M = {
  vm: mus('Virgílio', 'Bateria', 'VM', { monitorType: 'Auscultador', monitorObs: 'XLR Line (Mixer própria)', ownMixer: true }),
  pc: mus('', 'Percussão', 'PC'),
  mm: mus('Mário', 'Baixo', 'MM'),
  pr: mus('Paulo', 'Guitarra 1', 'PR'),
  ja: mus('Jorge', 'Trompete', 'JA'),
  pf: mus('Paulo F.', 'Trombone', 'PF'),
  ea: mus('Eduardo', 'Sax Tenor/Alto/Soprano', 'EA'),
  nd: mus('Nuno', 'Keys 1', 'ND', { monitorObs: 'XLR Line (Mixer própria)', ownMixer: true }),
  jl: mus('José', 'Keys 2', 'JL'),
  cs: mus('Cláudia', 'Voz', 'CS'),
  ht: mus('Hugo', 'Voz', 'HT'),
};
const tablet = [{ count: 1, description: '(tablet)' }];
const drumsRows = [['Bombo (In)','Mic','Tripé'],['Bombo (Out)','Mic','Tripé'],['Tarola 1 (Top)','Mic','Tripé'],['Tarola 1 (Bottom)','Mic','Tripé'],['Tarola 2 (Top)','Mic','Tripé'],
  ['Tom 1','Mic','Clamp'],['Tom 2','Mic','Clamp'],['Tom 3','Mic','Clamp'],['Tom 4','Mic','Clamp'],['Tom 5','Mic','Clamp'],['HH - L','Mic','Tripé'],['HH/Ride - R','Mic','Tripé'],['OH L','Mic','Tripé'],['OH R','Mic','Tripé']];
const O = {
  rDr: obj('riser', 'Estrado Bateria', 1.3, 1.3, 2, 2, { h: 0.5, rotation: -6, section: 'Bateria' }),
  rPc: obj('riser', 'Estrado Percussão', 3.6, 1.3, 2, 2, { h: 0.5, section: 'Percussão' }),
  rM1: obj('riser', 'Estrado Metais', 6.4, 1.3, 2, 2, { h: 0.5, section: 'Metais' }),
  rM2: obj('riser', 'Estrado Metais', 8.4, 1.3, 2, 2, { h: 0.5, section: 'Metais' }),
  dr: obj('drums', 'Bateria', 1.3, 1.2, 1.6, 1.4, { rotation: -6, musicianId: M.vm.id, section: 'Bateria', channelGroup: 'Drums', channels: drumsRows.map((r) => row(...r)), power: [{ count: 1, description: '' }] }),
  pc: obj('percussion', 'Percussão', 3.6, 1.2, 1.4, 1.2, { musicianId: M.pc.id, section: 'Percussão', channelGroup: 'Percussão', channels: [row('Timbala','Mic','Tripé'), row('Surdo','Mic','Tripé'), row('OH L','Mic','Tripé'), row('OH R','Mic','Tripé')], power: [{ count: 1, description: '' }] }),
  bx: obj('bassAmp', 'Baixo', 1.4, 2.9, 0.7, 0.4, { musicianId: M.mm.id, section: 'Baixo', channelGroup: 'Baixo', channels: [row('Baixo - Amplificador','XLR/D.I.','Tripé')], power: [{ count: 1, description: 'Amp' }, { count: 1, description: '(tablet)' }] }),
  gt: obj('guitarAmp', 'Guitarra 1', 6.9, 2.8, 0.7, 0.4, { musicianId: M.pr.id, section: 'Guitarra 1', channelGroup: 'Guitarra', channels: [row('Guitarra 1 (GEL)','Mic (Amp)'), row('Guitarra 1 (Acústica)','XLR/D.I.')], power: [{ count: 1, description: 'Amp' }, { count: 1, description: 'pedaleira' }], stands: 1 }),
  tp: obj('horn', 'Trompete', 6.0, 1.5, 0.4, 0.4, { musicianId: M.ja.id, section: 'Metais', channelGroup: 'Metais', channels: [row('Trompete','Mic','1 Shure ou Sennheiser (pinça)')], power: tablet, stands: 1 }),
  tb: obj('horn', 'Trombone', 7.4, 1.5, 0.4, 0.4, { musicianId: M.pf.id, section: 'Metais', channelGroup: 'Metais', channels: [row('Trombone','Mic','1 Shure ou Sennheiser (pinça)')], power: tablet, stands: 1 }),
  sx: obj('horn', 'Sax', 8.7, 1.5, 0.4, 0.4, { musicianId: M.ea.id, section: 'Metais', channelGroup: 'Metais', channels: [row('Sax Tenor / Alto / Soprano','Mic','1 Shure ou Sennheiser (pinça)')], power: tablet, stands: 1 }),
  k1: obj('keys', 'Keys 1 / BT', 8.6, 4.3, 1.4, 0.4, { musicianId: M.nd.id, section: 'Keys 1', channelGroup: 'Teclas', channels: [row('Keys 1 - L','XLR/D.I.','Mixer própria'), row('Keys 1 - R','XLR/D.I.','Mixer própria'), row('Backing Track - L','XLR/D.I.','Macbook + Módulo Audio USB'), row('Backing Track - R','XLR/D.I.','Macbook + Módulo Audio USB'), row('Click','XLR/D.I.','Macbook + Módulo Audio USB'), row('Voz Off','XLR/D.I.','Macbook + Módulo Audio USB')], power: [{ count: 1, description: '' }] }),
  tk: obj('talkback', 'Talkback', 9.6, 3.7, 0.3, 0.3, { section: 'Keys 1', channels: [row('Talkback','SM58','Tripé')] }),
  k2: obj('keys', 'Keys 2', 1.3, 4.3, 1.4, 0.4, { musicianId: M.jl.id, section: 'Keys 2', channelGroup: 'Teclas', channels: [row('Keys 2 - L','XLR/D.I.'), row('Keys 2 - R','XLR/D.I.')], power: [{ count: 1, description: '' }] }),
  vc: obj('vocalMic', 'Voz Cláudia', 4.2, 4.0, 0.3, 0.3, { musicianId: M.cs.id, section: 'Cantores', channelGroup: 'Vozes', channels: [row('Voz – Cláudia (Cantora)','SM Beta 58 / SM58','Tripé')], power: tablet }),
  vh: obj('vocalMic', 'Voz Hugo', 6.0, 4.0, 0.3, 0.3, { musicianId: M.ht.id, section: 'Cantores', channelGroup: 'Vozes', channels: [row('Voz – Hugo (Cantor)','SM Beta 58 / SM58','Tripé')], power: tablet }),
};
const reserva = { ...row('*** Reserva ***', 'SPARE', 'SPARE'), group: '' };
const order = ['dr','pc','bx','gt','tp','tb','sx','k1','tk','k2','vc','vh'].flatMap((k) => O[k].channels.map((c) => c.id));
const doc = {
  format: 'rider', version: 1,
  band: { name: 'Brasil Show', logo: null },
  stage: { width: 10, depth: 5 },
  musicians: Object.values(M), objects: Object.values(O), looseRows: [reserva],
  channelOrder: [...order, reserva.id], groupHeaders: true,
  auxOrder: Object.values(M).map((m) => m.id),
  texts: { monitorNotes: 'A sequência e número dos auxiliares são só indicativos. Podem ser alterados de acordo com o técnico.', contact: 'Contacto Exemplo\nexemplo@example.com\nTlm: 900 000 000' },
};
writeFileSync(new URL('./brasil-show.rider', import.meta.url), JSON.stringify(doc, null, 2));
