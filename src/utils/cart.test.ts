import type { CartItem, Coupon } from '../types'
import { PRODUCTS } from '../data/products'
import {
  cartTotals,
  createCartItem,
  discountAmount,
  lineDiscount,
  lineGross,
  lineTotal,
  normalizeQuantity,
  validateCoupon,
  validateItemDiscount,
} from './cart'

const item = (unitPrice: number, quantity: number, extra: Partial<CartItem> = {}): CartItem => ({
  productId: `p-${unitPrice}`,
  name: 'Item',
  ean: '7890000000000',
  unit: 'un',
  unitPrice,
  quantity,
  discount: null,
  ...extra,
})

describe('itens do carrinho', () => {
  it('cria item a partir do produto', () => {
    const p = PRODUCTS[6]
    expect(createCartItem(p, 2)).toMatchObject({ productId: p.id, unitPrice: p.price, quantity: 2, discount: null })
  })

  it('normaliza quantidade por unidade', () => {
    expect(normalizeQuantity(2.6, 'un')).toBe(3)
    expect(normalizeQuantity(0.2, 'un')).toBe(1)
    expect(normalizeQuantity(0.12345, 'kg')).toBe(0.123)
    expect(normalizeQuantity(-1, 'kg')).toBe(0)
  })

  it('calcula valor bruto com arredondamento para itens pesados', () => {
    expect(lineGross(item(649, 1.255, { unit: 'kg' }))).toBe(814) // 814,495 → 814
    expect(lineGross(item(1290, 0.35, { unit: 'kg' }))).toBe(452) // 451,5 → 452 (sem erro de ponto flutuante)
    expect(lineGross(item(1990, 3))).toBe(5970)
  })

  it('aplica desconto percentual e em valor', () => {
    expect(lineDiscount(item(1000, 2, { discount: { type: 'percent', value: 10 } }))).toBe(200)
    expect(lineTotal(item(1000, 2, { discount: { type: 'value', value: 350 } }))).toBe(1650)
  })

  it('limita o desconto ao valor da linha', () => {
    expect(discountAmount(500, { type: 'value', value: 900 })).toBe(500)
    expect(discountAmount(500, { type: 'percent', value: 150 })).toBe(500)
    expect(discountAmount(500, null)).toBe(0)
  })

  it('valida desconto informado pelo operador', () => {
    const i = item(1000, 1)
    expect(validateItemDiscount(i, { type: 'percent', value: 0 })).toMatch(/maior que zero/)
    expect(validateItemDiscount(i, { type: 'percent', value: 101 })).toMatch(/100%/)
    expect(validateItemDiscount(i, { type: 'value', value: 1001 })).toMatch(/maior que o valor/)
    expect(validateItemDiscount(i, { type: 'value', value: 1000 })).toBeNull()
  })
})

describe('cupons', () => {
  it('aceita cupom válido sem diferenciar maiúsculas', () => {
    const result = validateCoupon(' bemvindo10 ', 6000)
    expect(result.ok && result.coupon.code).toBe('BEMVINDO10')
  })

  it('rejeita cupom inexistente, vazio ou abaixo do mínimo', () => {
    expect(validateCoupon('', 6000)).toEqual({ ok: false, error: 'Informe o código do cupom.' })
    expect(validateCoupon('NAOEXISTE', 6000)).toEqual({ ok: false, error: 'Cupom inválido ou expirado.' })
    expect(validateCoupon('BEMVINDO10', 4999)).toEqual({ ok: false, error: 'Cupom válido para compras a partir de R$ 50,00.' })
  })
})

describe('cartTotals', () => {
  const pct: Coupon = { code: 'TESTE10', description: '', type: 'percent', value: 10, minSubtotal: 5000 }
  const fixed: Coupon = { code: 'MENOS5', description: '', type: 'value', value: 500, minSubtotal: 0 }

  it('soma subtotal, descontos de item e quantidade de itens', () => {
    const totals = cartTotals(
      [item(1000, 3), item(649, 0.5, { productId: 'kg', unit: 'kg', discount: { type: 'value', value: 25 } })],
      null,
    )
    expect(totals).toEqual({ itemCount: 4, subtotal: 3325, itemDiscounts: 25, couponDiscount: 0, couponWarning: null, total: 3300 })
  })

  it('aplica cupom percentual sobre o valor já com descontos de item', () => {
    const totals = cartTotals([item(3000, 2, { discount: { type: 'percent', value: 10 } })], pct)
    // 6000 − 600 = 5400; cupom 10% = 540
    expect(totals.couponDiscount).toBe(540)
    expect(totals.total).toBe(4860)
  })

  it('aplica cupom em valor', () => {
    expect(cartTotals([item(1200, 1)], fixed).total).toBe(700)
  })

  it('desconsidera cupom quando o mínimo deixa de ser atingido', () => {
    const totals = cartTotals([item(1000, 2)], pct)
    expect(totals.couponDiscount).toBe(0)
    expect(totals.couponWarning).toMatch(/a partir de R\$ 50,00/)
    expect(totals.total).toBe(2000)
  })

  it('carrinho vazio tem total zero', () => {
    expect(cartTotals([], null).total).toBe(0)
  })
})
