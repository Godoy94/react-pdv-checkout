import { centsToInput, formatBRL, formatQuantity, parseBRL } from './money'

describe('money', () => {
  it('formata centavos em BRL', () => {
    expect(formatBRL(0)).toBe('R$ 0,00')
    expect(formatBRL(1990)).toBe('R$ 19,90')
    expect(formatBRL(123456)).toBe('R$ 1.234,56')
  })

  it.each([
    ['12,50', 1250],
    ['R$ 1.234,56', 123456],
    ['10', 1000],
    ['10.5', 1050],
    ['1.000', 100000],
    ['0,01', 1],
  ])('converte "%s" em %i centavos', (input, expected) => {
    expect(parseBRL(input)).toBe(expected)
  })

  it.each(['', 'abc', '12,345', '-5', '1,2,3'])('rejeita entrada inválida "%s"', (input) => {
    expect(parseBRL(input)).toBeNull()
  })

  it('formata para edição e quantidades', () => {
    expect(centsToInput(1250)).toBe('12,50')
    expect(formatQuantity(3, 'un')).toBe('3 un')
    expect(formatQuantity(0.35, 'kg')).toBe('0,350 kg')
  })
})
