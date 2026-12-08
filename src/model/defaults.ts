import type { ObjectKind, RiderDoc } from './types';

export const KIND_DEFAULTS: Record<ObjectKind, { label: string; palette?: string; w: number; d: number; h: number; channelGroup: string }> = {
  riser:      { label: 'Estrado',          w: 2,   d: 2,   h: 0.5, channelGroup: '' },
  drums:      { label: 'Bateria',          w: 2,   d: 2,   h: 0,   channelGroup: 'Drums' },
  percussion: { label: 'Percussão',        w: 2,   d: 2,   h: 0,   channelGroup: 'Percussão' },
  keys:       { label: 'Teclado',          w: 1.4, d: 0.4, h: 0,   channelGroup: 'Teclas' },
  guitarAmp:  { label: 'Amp Guitarra',     w: 0.7, d: 0.4, h: 0,   channelGroup: 'Guitarra' },
  bassAmp:    { label: 'Amp Baixo',        w: 0.7, d: 0.4, h: 0,   channelGroup: 'Baixo' },
  guitar:     { label: 'Guitarra', palette: 'Guitarra (DI)',         w: 0.3, d: 0.2, h: 0,   channelGroup: 'Guitarra' },
  bass:       { label: 'Baixo', palette: 'Baixo (DI)',            w: 0.3, d: 0.2, h: 0,   channelGroup: 'Baixo' },
  pedalboard: { label: 'Pedaleira',        w: 0.7, d: 0.35, h: 0,  channelGroup: 'Guitarra' },
  vocalMic:   { label: 'Voz',              w: 0.3, d: 0.3, h: 0,   channelGroup: 'Vozes' },
  horn:       { label: 'Metais',           w: 0.4, d: 0.4, h: 0,   channelGroup: 'Metais' },
  laptop:     { label: 'Backing Track',    w: 0.5, d: 0.4, h: 0,   channelGroup: 'Teclas' },
  talkback:   { label: 'Talkback',         w: 0.3, d: 0.3, h: 0,   channelGroup: '' },
  wedge:      { label: 'Monitor',          w: 0.6, d: 0.4, h: 0,   channelGroup: '' },
  generic:    { label: 'Objeto',           w: 0.5, d: 0.5, h: 0,   channelGroup: '' },
};

export function newRider(name: string, width: number, depth: number): RiderDoc {
  return {
    format: 'rider', version: 1,
    band: { name, logo: null },
    stage: { width, depth },
    musicians: [], objects: [], looseRows: [],
    channelOrder: [], groupHeaders: true, auxOrder: [],
    texts: {
      monitorNotes: 'A sequência e número dos auxiliares são só indicativos. Podem ser alterados de acordo com o técnico.',
      contact: '',
    },
  };
}
