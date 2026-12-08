import { RIDER_TYPES, LIB_TYPES, LIB_SUGGESTED_NAME } from '../../src/io/fs';

// Regra do Chrome para showSaveFilePicker/showOpenFilePicker: ponto inicial, depois só letras, números, '+' e '.', máx. 16
const chromeOk = (ext: string) => /^\.[a-zA-Z0-9+.]{1,15}$/.test(ext) && !ext.endsWith('.');

describe('tipos dos seletores de ficheiros', () => {
  it('todas as extensões são aceites pelo Chrome', () => {
    const exts = [...RIDER_TYPES, ...LIB_TYPES].flatMap((t) => Object.values(t.accept).flat());
    expect(exts.length).toBeGreaterThan(0);
    for (const e of exts) expect(chromeOk(e), e).toBe(true);
  });
  it('o nome sugerido da biblioteca usa uma extensão aceite', () => {
    const ext = LIB_SUGGESTED_NAME.slice(LIB_SUGGESTED_NAME.indexOf('.'));
    expect(LIB_TYPES[0].accept['application/json']).toContain(ext);
  });
});
