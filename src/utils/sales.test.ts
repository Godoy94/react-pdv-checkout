import { generateDemoSales } from '../data/demoSales'
import type { CartItem, Payment, Sale } from '../types'
import { dateKey } from './date'
import { buildSale, dailySummary, formatSaleNumber } from './sales'

const items: CartItem[] = [
  { productId: 'a', name: 'Arroz', ean: '1', unit: 'un', unitPrice: 2690, quantity: 2, discount: null },
  { productId: 'b', name: 'Banana', ean: '2', unit: 'kg', unitPrice: 649, quantity: 1, discount: { type: 'value', value: 49 } },
]

describe('buildSale', () => {
  it('monta a venda com totais, itens e troco', () => {
    const payments: Payment[] = [{ id: 'x', method: 'dinheiro', amount: 5980, cashReceived: 6000, change: 20 }]
    const sale = buildSale({ items, coupon: null, payments, number: 7, operator: 'Caixa', now: new Date(2026, 11, 12, 10) })
    expect(sale).toMatchObject({ number: 7, subtotal: 6029, itemDiscounts: 49, total: 5980, change: 20, couponCode: null })
    expect(sale.items[1]).toMatchObject({ gross: 649, discountAmount: 49, total: 600 })
  })

  it('não finaliza com pagamento incompleto ou carrinho vazio', () => {
    expect(() => buildSale({ items, coupon: null, payments: [], number: 1, operator: 'x' })).toThrow('Pagamento incompleto')
    expect(() => buildSale({ items: [], coupon: null, payments: [], number: 1, operator: 'x' })).toThrow('Carrinho vazio')
  })
})

describe('dailySummary', () => {
  const day = new Date(2026, 11, 12)
  const sales: Sale[] = generateDemoSales(day, 1, 'Caixa 01')

  it('considera apenas as vendas do dia', () => {
    const other = generateDemoSales(new Date(2026, 11, 11), 100, 'Caixa 01')
    const summary = dailySummary([...sales, ...other], dateKey(day))
    expect(summary.count).toBe(sales.length)
    expect(summary.total).toBe(sales.reduce((a, s) => a + s.total, 0))
  })

  it('soma por forma de pagamento (líquido de troco) batendo com o total', () => {
    const s = dailySummary(sales, dateKey(day))
    const byMethodTotal = Object.values(s.byMethod).reduce((a, b) => a + b, 0)
    expect(byMethodTotal).toBe(s.total)
    expect(s.byMethod.dinheiro).toBeGreaterThan(0)
    expect(s.byMethod.pix).toBeGreaterThan(0)
    expect(s.averageTicket).toBe(Math.round(s.total / s.count))
  })

  it('dia sem vendas retorna zeros', () => {
    const s = dailySummary(sales, '2020-01-01')
    expect(s).toMatchObject({ count: 0, total: 0, averageTicket: 0, byMethod: { dinheiro: 0, debito: 0, credito: 0, pix: 0 } })
  })

  it('formata número da venda', () => {
    expect(formatSaleNumber(42)).toBe('000042')
  })
})
