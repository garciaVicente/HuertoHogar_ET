import { splitVatIncluded } from '../src/utils/tax.js';

describe('Desglose de IVA incluido', () => {
  it('separa neto e IVA desde un total con IVA incluido', () => {
    expect(splitVatIncluded(2000)).toEqual({ net: 1681, vat: 319, total: 2000 });
  });
  it('mantiene la suma neto + IVA igual al total publicado', () => {
    const result = splitVatIncluded(11900);
    expect(result.net).toBe(10000);
    expect(result.vat).toBe(1900);
    expect(result.net + result.vat).toBe(result.total);
  });
  it('no produce importes negativos', () => {
    expect(splitVatIncluded(-100)).toEqual({ net: 0, vat: 0, total: 0 });
  });
});
