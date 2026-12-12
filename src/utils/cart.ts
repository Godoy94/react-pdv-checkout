import { COUPONS } from '../data/coupons'
import type { CartItem, Cents, Coupon, ItemDiscount, Product } from '../types'

/** Arredonda quantidade para 3 casas (gramas) evitando erros de ponto flutuante. */
export const roundQty = (q: number) => Math.round(q * 1000) / 1000

export const quantityStep = (unit: CartItem['unit']) => (unit === 'kg' ? 0.1 : 1)

export function createCartItem(product: Product, quantity = 1): CartItem {
  return {
    productId: product.id,
    name: product.name,
    ean: product.ean,
    unit: product.unit,
    unitPrice: product.price,
    quantity: normalizeQuantity(quantity, product.unit),
    discount: null,
  }
}

/** Unidades inteiras para itens "un"; até 3 casas para itens a granel. */
export function normalizeQuantity(quantity: number, unit: CartItem['unit']): number {
  if (!Number.isFinite(quantity) || quantity <= 0) return 0
  return unit === 'un' ? Math.max(1, Math.round(quantity)) : roundQty(quantity)
}

/** Preço × quantidade com aritmética inteira (milésimos) e arredondamento meio-para-cima. */
export const lineGross = (item: CartItem): Cents => {
  const thousandths = Math.round(item.quantity * 1000)
  return Math.floor((item.unitPrice * thousandths + 500) / 1000)
}

export function discountAmount(base: Cents, discount: ItemDiscount | null): Cents {
  if (!discount || base <= 0) return 0
  const raw = discount.type === 'percent' ? Math.round((base * discount.value) / 100) : Math.round(discount.value)
  return Math.min(Math.max(raw, 0), base)
}

export const lineDiscount = (item: CartItem): Cents => discountAmount(lineGross(item), item.discount)

export const lineTotal = (item: CartItem): Cents => lineGross(item) - lineDiscount(item)

/** Valida um desconto de item informado pelo operador. Retorna a mensagem de erro ou `null`. */
export function validateItemDiscount(item: CartItem, discount: ItemDiscount): string | null {
  if (!Number.isFinite(discount.value) || discount.value <= 0) return 'Informe um desconto maior que zero.'
  if (discount.type === 'percent' && discount.value > 100) return 'O percentual não pode passar de 100%.'
  if (discount.type === 'value' && discount.value > lineGross(item)) return 'O desconto não pode ser maior que o valor do item.'
  return null
}

export type CouponResult = { ok: true; coupon: Coupon } | { ok: false; error: string }

export function findCoupon(code: string, coupons: Coupon[] = COUPONS): Coupon | undefined {
  const normalized = code.trim().toUpperCase()
  return coupons.find((c) => c.code === normalized)
}

/** Valida o cupom contra o subtotal já com descontos de itens. */
export function validateCoupon(code: string, base: Cents, coupons: Coupon[] = COUPONS): CouponResult {
  if (!code.trim()) return { ok: false, error: 'Informe o código do cupom.' }
  const coupon = findCoupon(code, coupons)
  if (!coupon) return { ok: false, error: 'Cupom inválido ou expirado.' }
  if (base < coupon.minSubtotal) {
    const min = (coupon.minSubtotal / 100).toFixed(2).replace('.', ',')
    return { ok: false, error: `Cupom válido para compras a partir de R$ ${min}.` }
  }
  return { ok: true, coupon }
}

export interface CartTotals {
  itemCount: number
  subtotal: Cents
  itemDiscounts: Cents
  couponDiscount: Cents
  /** Mensagem quando o cupom aplicado deixou de valer (ex.: itens removidos). */
  couponWarning: string | null
  total: Cents
}

export function cartTotals(items: CartItem[], coupon: Coupon | null): CartTotals {
  const subtotal = items.reduce((acc, i) => acc + lineGross(i), 0)
  const itemDiscounts = items.reduce((acc, i) => acc + lineDiscount(i), 0)
  const base = subtotal - itemDiscounts
  let couponDiscount = 0
  let couponWarning: string | null = null
  if (coupon) {
    const result = validateCoupon(coupon.code, base, [coupon])
    if (result.ok) couponDiscount = discountAmount(base, { type: coupon.type, value: coupon.value })
    else couponWarning = result.error
  }
  const itemCount = items.reduce((acc, i) => acc + (i.unit === 'un' ? i.quantity : 1), 0)
  return { itemCount, subtotal, itemDiscounts, couponDiscount, couponWarning, total: base - couponDiscount }
}
