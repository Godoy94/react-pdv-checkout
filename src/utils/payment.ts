import type { Cents, Payment, PaymentMethod } from '../types'

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  dinheiro: 'Dinheiro',
  debito: 'Cartão de débito',
  credito: 'Cartão de crédito',
  pix: 'PIX',
}

export const PAYMENT_METHODS: PaymentMethod[] = ['dinheiro', 'debito', 'credito', 'pix']

export const MAX_INSTALLMENTS = 12
/** Valor mínimo de cada parcela no crédito. */
export const MIN_INSTALLMENT: Cents = 1000

export interface PaymentSummary {
  paid: Cents
  remaining: Cents
  change: Cents
  isComplete: boolean
}

export function paymentSummary(total: Cents, payments: Payment[]): PaymentSummary {
  const paid = payments.reduce((acc, p) => acc + p.amount, 0)
  const remaining = Math.max(total - paid, 0)
  const change = payments.reduce((acc, p) => acc + (p.change ?? 0), 0)
  return { paid, remaining, change, isComplete: total > 0 && remaining === 0 }
}

/** Troco = valor recebido − valor devido (nunca negativo). */
export function calculateChange(due: Cents, received: Cents): Cents {
  return Math.max(received - due, 0)
}

/** Divide um valor em parcelas inteiras em centavos; a diferença de arredondamento vai na 1ª parcela. */
export function splitInstallments(amount: Cents, installments: number): Cents[] {
  const n = Math.max(1, Math.floor(installments))
  const base = Math.floor(amount / n)
  const parts = Array.from({ length: n }, () => base)
  parts[0] += amount - base * n
  return parts
}

export interface InstallmentOption {
  installments: number
  value: Cents
  label: string
}

/** Opções de parcelamento sem juros respeitando a parcela mínima. */
export function installmentOptions(amount: Cents, max = MAX_INSTALLMENTS, min = MIN_INSTALLMENT): InstallmentOption[] {
  const options: InstallmentOption[] = []
  for (let n = 1; n <= max; n++) {
    if (n > 1 && amount / n < min) break
    const value = splitInstallments(amount, n)[0]
    const formatted = (value / 100).toFixed(2).replace('.', ',')
    options.push({ installments: n, value, label: n === 1 ? `À vista (1x de R$ ${formatted})` : `${n}x de R$ ${formatted} sem juros` })
  }
  return options
}

export interface PaymentDraft {
  method: PaymentMethod
  amount: Cents | null
  cashReceived?: Cents | null
  installments?: number
}

/** Valida um pagamento antes de adicioná-lo. Retorna mensagem de erro ou `null`. */
export function validatePayment(draft: PaymentDraft, remaining: Cents): string | null {
  if (remaining <= 0) return 'O valor da venda já foi totalmente pago.'
  if (draft.amount === null || !Number.isFinite(draft.amount) || draft.amount <= 0) return 'Informe um valor válido.'
  if (draft.amount > remaining) return 'O valor excede o restante a pagar.'
  if (draft.method === 'dinheiro') {
    const received = draft.cashReceived ?? draft.amount
    if (received === null || received < draft.amount) return 'Valor recebido menor que o valor a pagar.'
  }
  if (draft.method === 'credito') {
    const n = draft.installments ?? 1
    const valid = installmentOptions(draft.amount).some((o) => o.installments === n)
    if (!valid) return 'Parcelamento indisponível para este valor.'
  }
  return null
}

let counter = 0
export const newId = (prefix = 'id') => `${prefix}-${Date.now().toString(36)}-${(counter++).toString(36)}`

/** Cria o pagamento a partir de um rascunho já validado. */
export function buildPayment(draft: PaymentDraft, extras: { pixCode?: string } = {}): Payment {
  const amount = draft.amount ?? 0
  const payment: Payment = { id: newId('pg'), method: draft.method, amount }
  if (draft.method === 'dinheiro') {
    const received = draft.cashReceived ?? amount
    payment.cashReceived = received
    payment.change = calculateChange(amount, received)
  }
  if (draft.method === 'credito') payment.installments = draft.installments ?? 1
  if (draft.method === 'pix' && extras.pixCode) payment.pixCode = extras.pixCode
  return payment
}

/** Sugestões de cédulas para agilizar o troco (próximos valores "redondos"). */
export function cashSuggestions(due: Cents): Cents[] {
  if (due <= 0) return []
  const bills = [200, 500, 1000, 2000, 5000, 10000, 20000]
  const set = new Set<Cents>([due])
  for (const b of bills) {
    const v = Math.ceil(due / b) * b
    if (v > due) set.add(v)
  }
  return [...set].sort((a, b) => a - b).slice(0, 5)
}
