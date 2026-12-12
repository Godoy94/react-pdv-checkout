import type { Payment } from '../types'
import {
  buildPayment,
  calculateChange,
  cashSuggestions,
  installmentOptions,
  paymentSummary,
  splitInstallments,
  validatePayment,
} from './payment'

describe('troco', () => {
  it('calcula troco', () => {
    expect(calculateChange(4370, 5000)).toBe(630)
    expect(calculateChange(4370, 4370)).toBe(0)
  })

  it('nunca retorna troco negativo', () => {
    expect(calculateChange(5000, 2000)).toBe(0)
  })

  it('sugere cédulas próximas do valor devido', () => {
    expect(cashSuggestions(4370)).toEqual([4370, 4400, 4500, 5000, 6000])
    expect(cashSuggestions(0)).toEqual([])
  })
})

describe('parcelamento', () => {
  it('divide sem perder centavos', () => {
    const parts = splitInstallments(10000, 3)
    expect(parts).toEqual([3334, 3333, 3333])
    expect(parts.reduce((a, b) => a + b, 0)).toBe(10000)
  })

  it('respeita parcela mínima de R$ 10,00 e máximo de 12x', () => {
    expect(installmentOptions(3500).map((o) => o.installments)).toEqual([1, 2, 3])
    expect(installmentOptions(500000)).toHaveLength(12)
    expect(installmentOptions(900)).toHaveLength(1)
  })

  it('gera rótulos legíveis', () => {
    const [vista, duas] = installmentOptions(5000)
    expect(vista.label).toBe('À vista (1x de R$ 50,00)')
    expect(duas.label).toBe('2x de R$ 25,00 sem juros')
  })
})

describe('validatePayment', () => {
  it('exige valor positivo e dentro do restante', () => {
    expect(validatePayment({ method: 'pix', amount: null }, 1000)).toMatch(/valor válido/)
    expect(validatePayment({ method: 'pix', amount: 0 }, 1000)).toMatch(/valor válido/)
    expect(validatePayment({ method: 'debito', amount: 1500 }, 1000)).toMatch(/excede/)
    expect(validatePayment({ method: 'debito', amount: 1000 }, 1000)).toBeNull()
  })

  it('bloqueia quando a venda já está paga', () => {
    expect(validatePayment({ method: 'pix', amount: 100 }, 0)).toMatch(/totalmente pago/)
  })

  it('exige valor recebido suficiente no dinheiro', () => {
    expect(validatePayment({ method: 'dinheiro', amount: 1000, cashReceived: 500 }, 1000)).toMatch(/menor/)
    expect(validatePayment({ method: 'dinheiro', amount: 1000, cashReceived: 2000 }, 1000)).toBeNull()
  })

  it('valida parcelas disponíveis no crédito', () => {
    expect(validatePayment({ method: 'credito', amount: 3000, installments: 3 }, 3000)).toBeNull()
    expect(validatePayment({ method: 'credito', amount: 3000, installments: 4 }, 3000)).toMatch(/indisponível/)
  })
})

describe('buildPayment e paymentSummary', () => {
  it('registra troco no pagamento em dinheiro', () => {
    const p = buildPayment({ method: 'dinheiro', amount: 4370, cashReceived: 5000 })
    expect(p).toMatchObject({ method: 'dinheiro', amount: 4370, cashReceived: 5000, change: 630 })
  })

  it('registra parcelas no crédito e código no PIX', () => {
    expect(buildPayment({ method: 'credito', amount: 3000, installments: 3 }).installments).toBe(3)
    expect(buildPayment({ method: 'pix', amount: 3000 }, { pixCode: 'abc' }).pixCode).toBe('abc')
  })

  it('resume pagamento dividido entre formas', () => {
    const payments: Payment[] = [
      { id: '1', method: 'pix', amount: 3000 },
      { id: '2', method: 'dinheiro', amount: 1370, cashReceived: 2000, change: 630 },
    ]
    expect(paymentSummary(4370, payments)).toEqual({ paid: 4370, remaining: 0, change: 630, isComplete: true })
    expect(paymentSummary(5000, payments.slice(0, 1))).toEqual({ paid: 3000, remaining: 2000, change: 0, isComplete: false })
  })

  it('venda de valor zero não está completa', () => {
    expect(paymentSummary(0, []).isComplete).toBe(false)
  })
})
