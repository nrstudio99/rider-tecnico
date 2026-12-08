import { useEffect, useState } from 'preact/hooks';
import { KIND_DEFAULTS } from '../model/defaults';
import { newId } from '../model/ids';
import type { LibraryItem, LooseRow, Musician, ObjectKind, RiderDoc, StageObject, ChannelRow, TextPart } from '../model/types';
import { insertObjectRows } from '../rider/channels';
import { instantiate } from '../library/library';
import { normalizeChannelOrder } from '../io/riderFile';

export interface State { doc: RiderDoc; dirty: boolean; selection: string | null }

const snap = (n: number) => Math.round(n * 10) / 10;

export function isOutsideStage(o: StageObject, stage: { width: number; depth: number }): boolean {
  const a = (o.rotation * Math.PI) / 180;
  const cos = Math.abs(Math.cos(a)), sin = Math.abs(Math.sin(a));
  const hw = (o.w * cos + o.d * sin) / 2;
  const hd = (o.w * sin + o.d * cos) / 2;
  const eps = 1e-6;
  return o.x - hw < -eps || o.y - hd < -eps || o.x + hw > stage.width + eps || o.y + hd > stage.depth + eps;
}

export function initialsOf(name: string): string {
  return name.trim().split(/\s+/).filter(Boolean).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
}

export type Store = ReturnType<typeof createStore>;

export function createStore(initial: RiderDoc) {
  let state: State = { doc: initial, dirty: false, selection: null };
  const subs = new Set<() => void>();
  const emit = () => subs.forEach((f) => f());

  function change(fn: (d: RiderDoc) => void) {
    const d = structuredClone(state.doc);
    fn(d);
    state = { ...state, doc: d, dirty: true };
    emit();
  }
  const findObj = (d: RiderDoc, id: string) => d.objects.find((o) => o.id === id);

  return {
    getState: () => state,
    subscribe(fn: () => void) { subs.add(fn); return () => { subs.delete(fn); }; },

    setStage(width: number, depth: number) { change((d) => { d.stage = { width, depth }; }); },
    setBand(patch: Partial<RiderDoc['band']>) { change((d) => { d.band = { ...d.band, ...patch }; }); },
    setTexts(patch: Partial<RiderDoc['texts']>) { change((d) => { d.texts = { ...d.texts, ...patch }; }); },
    setGroupHeaders(v: boolean) { change((d) => { d.groupHeaders = v; }); },

    addObject(kind: ObjectKind, x: number, y: number): string {
      const def = KIND_DEFAULTS[kind];
      const o: StageObject = { id: newId(), kind, label: def.label, x: snap(x), y: snap(y), w: def.w, d: def.d, h: def.h, rotation: 0,
        musicianId: null, section: '', channelGroup: def.channelGroup, channels: [], power: [], stands: 0 };
      change((d) => { d.objects.push(o); d.channelOrder = insertObjectRows(d, o); });
      state = { ...state, selection: o.id }; emit();
      return o.id;
    },
    addFromLibrary(item: LibraryItem, x: number, y: number): string {
      const { object, musician } = instantiate(item, snap(x), snap(y));
      change((d) => {
        if (musician) {
          const same = d.musicians.find((m) => m.name.trim().toLowerCase() === musician.name.trim().toLowerCase()
            && m.role.trim().toLowerCase() === musician.role.trim().toLowerCase());
          if (same) object.musicianId = same.id;
          else { d.musicians.push(musician); d.auxOrder.push(musician.id); }
        }
        d.objects.push(object);
        d.channelOrder = insertObjectRows(d, object);
      });
      state = { ...state, selection: object.id }; emit();
      return object.id;
    },
    updateObject(id: string, patch: Partial<StageObject>) {
      change((d) => {
        const o = findObj(d, id); if (!o) return;
        const groupChanged = patch.channelGroup !== undefined && patch.channelGroup !== o.channelGroup;
        Object.assign(o, patch);
        if (patch.channels) d.channelOrder = normalizeChannelOrder(d);
        if (groupChanged) d.channelOrder = insertObjectRows(d, o);
      });
    },
    setOffset(id: string, part: TextPart, dx: number, dy: number) {
      const q = (v: number) => Math.round(v * 20) / 20 || 0;
      change((d) => { const o = findObj(d, id); if (o) o.offsets = { ...o.offsets, [part]: [q(dx), q(dy)] }; });
    },
    resetOffsets(id: string) { change((d) => { const o = findObj(d, id); if (o) o.offsets = {}; }); },
    changeKind(id: string, kind: ObjectKind) {
      change((d) => {
        const o = findObj(d, id); if (!o || o.kind === kind) return;
        const from = KIND_DEFAULTS[o.kind], to = KIND_DEFAULTS[kind];
        if (o.label === from.label) o.label = to.label;
        const groupChanged = o.channelGroup === from.channelGroup && from.channelGroup !== to.channelGroup;
        if (groupChanged) o.channelGroup = to.channelGroup;
        o.kind = kind; o.w = to.w; o.d = to.d; o.h = to.h;
        if (groupChanged) d.channelOrder = insertObjectRows(d, o);
      });
    },
    moveObject(id: string, x: number, y: number) { change((d) => { const o = findObj(d, id); if (o) { o.x = snap(x); o.y = snap(y); } }); },
    rotateObject(id: string, deg: number) { change((d) => { const o = findObj(d, id); if (o) o.rotation = ((deg % 360) + 360) % 360; }); },
    removeObject(id: string) {
      change((d) => {
        const o = findObj(d, id); if (!o) return;
        const gone = new Set(o.channels.map((c) => c.id));
        d.objects = d.objects.filter((x) => x.id !== id);
        d.channelOrder = d.channelOrder.filter((r) => !gone.has(r));
      });
      if (state.selection === id) { state = { ...state, selection: null }; emit(); }
    },

    addObjectRow(objectId: string, row: Partial<ChannelRow> = {}): string {
      const r: ChannelRow = { id: newId(), instrument: '', mic: '', stand: '', ...row };
      change((d) => {
        const o = findObj(d, objectId); if (!o) return;
        const lastOwn = [...d.channelOrder].reverse().find((id) => o.channels.some((c) => c.id === id));
        o.channels.push(r);
        if (lastOwn) { const i = d.channelOrder.indexOf(lastOwn); d.channelOrder.splice(i + 1, 0, r.id); }
        else d.channelOrder = insertObjectRows(d, o);
      });
      return r.id;
    },
    addLooseRow(group: string): string {
      const r: LooseRow = { id: newId(), instrument: '', mic: '', stand: '', group };
      change((d) => { d.looseRows.push(r); d.channelOrder.push(r.id); });
      return r.id;
    },
    updateRow(id: string, patch: Partial<LooseRow>) {
      change((d) => {
        const lr = d.looseRows.find((r) => r.id === id);
        if (lr) { Object.assign(lr, patch); return; }
        for (const o of d.objects) { const c = o.channels.find((x) => x.id === id); if (c) { Object.assign(c, patch); return; } }
      });
    },
    removeRow(id: string) {
      change((d) => {
        d.looseRows = d.looseRows.filter((r) => r.id !== id);
        for (const o of d.objects) o.channels = o.channels.filter((c) => c.id !== id);
        d.channelOrder = d.channelOrder.filter((r) => r !== id);
      });
    },
    setChannelOrder(ids: string[]) { change((d) => { d.channelOrder = ids; d.channelOrder = normalizeChannelOrder(d); }); },

    addMusician(partial: Partial<Musician>): string {
      const m: Musician = { id: newId(), name: '', role: '', initials: '', monitorType: 'In Ear', monitorObs: '', ownMixer: false, section: '', ...partial };
      if (!m.initials) m.initials = initialsOf(m.name || m.role);
      change((d) => { d.musicians.push(m); d.auxOrder.push(m.id); });
      return m.id;
    },
    updateMusician(id: string, patch: Partial<Musician>) {
      change((d) => { const m = d.musicians.find((x) => x.id === id); if (m) Object.assign(m, patch); });
    },
    removeMusician(id: string) {
      change((d) => {
        d.musicians = d.musicians.filter((m) => m.id !== id);
        d.auxOrder = d.auxOrder.filter((x) => x !== id);
        for (const o of d.objects) if (o.musicianId === id) o.musicianId = null;
      });
    },
    setAuxOrder(ids: string[]) { change((d) => { d.auxOrder = ids; }); },

    select(id: string | null) { state = { ...state, selection: id }; emit(); },
    markSaved() { state = { ...state, dirty: false }; emit(); },
    replaceDoc(doc: RiderDoc) { state = { doc, dirty: false, selection: null }; emit(); },
  };
}

export function useStore(store: Store): State {
  const [, force] = useState(0);
  useEffect(() => store.subscribe(() => force((n) => n + 1)), [store]);
  return store.getState();
}
