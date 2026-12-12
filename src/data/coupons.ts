import type { Coupon } from '../types'

export const COUPONS: Coupon[] = [
  { code: 'BEMVINDO10', description: '10% de desconto em compras a partir de R$ 50,00', type: 'percent', value: 10, minSubtotal: 5000 },
  { code: 'SABIA5', description: 'R$ 5,00 de desconto em compras a partir de R$ 30,00', type: 'value', value: 500, minSubtotal: 3000 },
  { code: 'CLUBE15', description: '15% de desconto em compras a partir de R$ 150,00', type: 'percent', value: 15, minSubtotal: 15000 },
]
