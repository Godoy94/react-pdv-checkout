import type { CartItem, Cents, Coupon, Payment, PaymentMethod, Sale } from '../types'
import { cartTotals, lineDiscount, lineGross, lineTotal } from './cart'
import { dateKey } from './date'
import { newId, paymentSummary } from './payment'

export interface BuildSaleInput {
  items: CartItem[]
  coupon: Coupon | null
  payments: Payment[]
  number: number
  operator: string
  now?: Date
}

/** Monta a venda finalizada. Lança erro se o pagamento não cobrir o total. */
export function buildSale({ items, coupon, payments, number, operator, now = new Date() }: BuildSaleInput): Sale {
  if (items.length === 0) throw new Error('Carrinho vazio')
  const totals = cartTotals(items, coupon)
  const summary = paymentSummary(totals.total, payments)
  if (!summary.isComplete || summary.paid !== totals.total) throw new Error('Pagamento incompleto')
  return {
    id: newId('venda'),
    number,
    createdAt: now.toISOString(),
    operator,
    items: items.map((i) => ({ ...i, gross: lineGross(i), discountAmount: lineDiscount(i), total: lineTotal(i) })),
    subtotal: totals.subtotal,
    itemDiscounts: totals.itemDiscounts,
    couponCode: totals.couponDiscount > 0 && coupon ? coupon.code : null,
    couponDiscount: totals.couponDiscount,
    total: totals.total,
    payments,
    change: summary.change,
  }
}

export interface DailySummary {
  date: string
  count: number
  total: Cents
  averageTicket: Cents
  discounts: Cents
  itemsSold: number
  change: Cents
  byMethod: Record<PaymentMethod, Cents>
}

export function salesOfDay(sales: Sale[], key: string): Sale[] {
  return sales.filter((s) => dateKey(s.createdAt) === key)
}

/** Resumo do dia: totais, ticket médio e total por forma de pagamento (líquido de troco). */
export function dailySummary(sales: Sale[], key: string): DailySummary {
  const day = salesOfDay(sales, key)
  const byMethod: Record<PaymentMethod, Cents> = { dinheiro: 0, debito: 0, credito: 0, pix: 0 }
  let total = 0
  let discounts = 0
  let itemsSold = 0
  let change = 0
  for (const sale of day) {
    total += sale.total
    discounts += sale.itemDiscounts + sale.couponDiscount
    change += sale.change
    itemsSold += sale.items.reduce((acc, i) => acc + (i.unit === 'un' ? i.quantity : 1), 0)
    for (const p of sale.payments) byMethod[p.method] += p.amount
  }
  return {
    date: key,
    count: day.length,
    total,
    averageTicket: day.length ? Math.round(total / day.length) : 0,
    discounts,
    itemsSold,
    change,
    byMethod,
  }
}

export const formatSaleNumber = (n: number) => String(n).padStart(6, '0')
