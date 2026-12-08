export type ObjectKind =
  | 'riser' | 'drums' | 'percussion' | 'keys' | 'guitarAmp' | 'bassAmp' | 'guitar' | 'bass' | 'pedalboard'
  | 'vocalMic' | 'horn' | 'laptop' | 'talkback' | 'wedge' | 'generic';

export type TextPart = 'label' | 'person' | 'badge';

export interface ChannelRow { id: string; instrument: string; mic: string; stand: string }
export interface PowerItem { count: number; description: string }

export interface StageObject {
  id: string; kind: ObjectKind; label: string;
  /** centro, metros; x a partir da esquerda (vista do público), y a partir do fundo do palco */
  x: number; y: number;
  w: number; d: number; h: number; rotation: number;
  musicianId: string | null; section: string; channelGroup: string;
  channels: ChannelRow[]; power: PowerItem[]; stands: number;
  /** desvio (m) dos textos em relação à posição automática */
  offsets?: Partial<Record<TextPart, [number, number]>>;
}

export interface Musician {
  id: string; name: string; role: string; initials: string;
  monitorType: string; monitorObs: string; ownMixer: boolean; section: string;
}

export interface LooseRow extends ChannelRow { group: string }

export interface RiderDoc {
  format: 'rider'; version: 1;
  band: { name: string; logo: string | null };
  stage: { width: number; depth: number };
  musicians: Musician[]; objects: StageObject[];
  looseRows: LooseRow[];
  channelOrder: string[];
  groupHeaders: boolean;
  auxOrder: string[];
  texts: { monitorNotes: string; contact: string };
}

export interface LibraryItem {
  id: string; name: string;
  object: Omit<StageObject, 'id' | 'x' | 'y' | 'musicianId'>;
  musician: Omit<Musician, 'id'> | null;
}

export interface LibraryDoc {
  format: 'rider-lib'; version: 1;
  items: LibraryItem[];
  musicians: (Omit<Musician, 'id'> & { libId: string })[];
}
