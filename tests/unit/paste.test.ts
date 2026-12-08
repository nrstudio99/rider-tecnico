import { parseChannelPaste } from '../../src/rider/paste';

describe('colar várias vias', () => {
  it('uma linha por via, colunas por tabulação (Excel)', () => {
    expect(parseChannelPaste('Bombo In\tBeta 91\t\nTarola Top\tSM57\tTripé curto\n')).toEqual([
      { instrument: 'Bombo In', mic: 'Beta 91', stand: '' },
      { instrument: 'Tarola Top', mic: 'SM57', stand: 'Tripé curto' },
    ]);
  });
  it('aceita ; e | e ignora linhas vazias', () => {
    expect(parseChannelPaste('Hi-Hat; SM81; Tripé\n\n  Tom 1 | e604 ')).toEqual([
      { instrument: 'Hi-Hat', mic: 'SM81', stand: 'Tripé' },
      { instrument: 'Tom 1', mic: 'e604', stand: '' },
    ]);
  });
  it('sem separadores, a linha inteira é o instrumento', () => {
    expect(parseChannelPaste('Overhead L\nOverhead R')).toEqual([
      { instrument: 'Overhead L', mic: '', stand: '' },
      { instrument: 'Overhead R', mic: '', stand: '' },
    ]);
  });
  it('tira o número da via e a linha de cabeçalho', () => {
    expect(parseChannelPaste('Nº\tInstrumento\tMIC/D.I.\tTripé\n1\tBombo\tBeta 91\t\n2. Tarola')).toEqual([
      { instrument: 'Bombo', mic: 'Beta 91', stand: '' },
      { instrument: 'Tarola', mic: '', stand: '' },
    ]);
  });
});
