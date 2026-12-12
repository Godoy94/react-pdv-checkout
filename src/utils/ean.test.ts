import { PRODUCTS } from '../data/products'
import { eanCheckDigit, isValidEan13 } from './ean'

describe('EAN-13', () => {
  it('calcula o dígito verificador', () => {
    expect(eanCheckDigit('789100031550')).toBe(7)
    expect(() => eanCheckDigit('123')).toThrow()
  })

  it('valida códigos', () => {
    expect(isValidEan13('7891000315507')).toBe(true)
    expect(isValidEan13('7891000315508')).toBe(false)
    expect(isValidEan13('78910003155')).toBe(false)
  })

  it('todos os produtos do catálogo têm EAN válido e único', () => {
    expect(PRODUCTS.every((p) => isValidEan13(p.ean))).toBe(true)
    expect(new Set(PRODUCTS.map((p) => p.ean)).size).toBe(PRODUCTS.length)
  })
})
