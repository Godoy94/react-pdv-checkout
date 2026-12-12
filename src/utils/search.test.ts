import { PRODUCTS } from '../data/products'
import { parseScanInput, searchProducts } from './search'

describe('searchProducts', () => {
  it('busca por nome ignorando acentos e caixa', () => {
    const result = searchProducts(PRODUCTS, 'FEIJAO')
    expect(result.map((p) => p.name)).toEqual(['Feijão carioca 1kg'])
  })

  it('busca por vários termos', () => {
    expect(searchProducts(PRODUCTS, 'pão forma').map((p) => p.name)).toEqual(['Pão de forma integral'])
  })

  it('busca por parte do código de barras', () => {
    const ean = PRODUCTS[5].ean
    expect(searchProducts(PRODUCTS, ean)).toEqual([PRODUCTS[5]])
  })

  it('filtra por categoria', () => {
    const result = searchProducts(PRODUCTS, '', 'bebidas')
    expect(result.length).toBeGreaterThan(0)
    expect(result.every((p) => p.category === 'bebidas')).toBe(true)
  })

  it('combina busca e categoria', () => {
    expect(searchProducts(PRODUCTS, 'leite', 'limpeza')).toEqual([])
  })
})

describe('parseScanInput', () => {
  it('lê apenas o código', () => {
    expect(parseScanInput('7890012341375')).toEqual({ quantity: 1, code: '7890012341375' })
  })

  it('lê quantidade multiplicada', () => {
    expect(parseScanInput('3*7890012341375')).toEqual({ quantity: 3, code: '7890012341375' })
    expect(parseScanInput('0,350 x 7890012341375')).toEqual({ quantity: 0.35, code: '7890012341375' })
  })

  it('rejeita textos que não são códigos', () => {
    expect(parseScanInput('banana')).toBeNull()
    expect(parseScanInput('0*7890012341375')).toBeNull()
  })
})
