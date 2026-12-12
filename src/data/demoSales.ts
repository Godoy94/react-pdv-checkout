import type { Payment, PaymentMethod, Sale } from '../types'
import { createCartItem } from '../utils/cart'
import { generatePixPayload } from '../utils/pix'
import { buildSale } from '../utils/sales'
import { PRODUCTS } from './products'

/** Gera vendas de exemplo para o dia informado (útil para demonstrar o histórico). */
export function generateDemoSales(day: Date, startNumber: number, operator: string): Sale[] {
  const plans: { picks: [number, number][]; methods: PaymentMethod[]; hour: number; minute: number }[] = [
    { picks: [[6, 1], [7, 2], [19, 2], [24, 0.42]], methods: ['dinheiro'], hour: 8, minute: 12 },
    { picks: [[9, 1], [22, 1], [31, 1]], methods: ['pix'], hour: 9, minute: 3 },
    { picks: [[29, 1.25], [14, 2], [17, 6]], methods: ['credito'], hour: 10, minute: 41 },
    { picks: [[37, 1], [32, 2], [33, 1], [38, 3]], methods: ['debito'], hour: 11, minute: 20 },
    { picks: [[0, 1.1], [1, 0.8], [4, 2], [20, 1]], methods: ['pix', 'dinheiro'], hour: 12, minute: 5 },
    { picks: [[27, 1], [26, 1], [16, 2]], methods: ['debito', 'credito'], hour: 15, minute: 47 },
    { picks: [[10, 3], [12, 2], [21, 4], [15, 6]], methods: ['dinheiro'], hour: 17, minute: 30 },
  ]
  return plans.map((plan, idx) => {
    const items = plan.picks.map(([i, q]) => createCartItem(PRODUCTS[i], q))
    const subtotal = items.reduce((acc, i) => acc + Math.round(i.unitPrice * i.quantity), 0)
    const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), plan.hour, plan.minute)
    const payments: Payment[] = []
    let remaining = subtotal
    plan.methods.forEach((method, mIdx) => {
      const amount = mIdx === plan.methods.length - 1 ? remaining : Math.round(remaining / 2)
      remaining -= amount
      const p: Payment = { id: `demo-${idx}-${mIdx}`, method, amount }
      if (method === 'dinheiro') {
        p.cashReceived = Math.ceil(amount / 5000) * 5000
        p.change = p.cashReceived - amount
      }
      if (method === 'credito') p.installments = amount >= 6000 ? 3 : 1
      if (method === 'pix') p.pixCode = generatePixPayload(amount, { txid: `DEMO${idx}` })
      payments.push(p)
    })
    const sale = buildSale({ items, coupon: null, payments, number: startNumber + idx, operator, now: at })
    return { ...sale, id: `demo-${at.getTime()}-${idx}` }
  })
}
