import type { Cents } from '../types'

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** Formata centavos como moeda brasileira, ex.: 123456 → "R$ 1.234,56". */
export function formatBRL(cents: Cents): string {
  // Intl usa espaço não separável; normalizamos para espaço comum (melhor para testes e cupom).
  return brl.format(cents / 100).replace(/\u00a0/g, ' ')
}

/**
 * Converte texto digitado pelo operador em centavos.
 * Aceita "12,50", "R$ 1.234,56", "10" e "10.5". Retorna `null` se inválido.
 */
export function parseBRL(input: string): Cents | null {
  let s = input.replace(/R\$|\s/g, '')
  if (!s) return null
  if (s.includes(',')) {
    s = s.replace(/\./g, '').replace(',', '.')
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, '')
  }
  if (!/^\d+(\.\d{0,2})?$/.test(s)) return null
  return Math.round(Number(s) * 100)
}

/** Formata centavos para edição em campo de texto, ex.: 1250 → "12,50". */
export function centsToInput(cents: Cents): string {
  return (cents / 100).toFixed(2).replace('.', ',')
}

export function formatQuantity(quantity: number, unit: 'un' | 'kg'): string {
  if (unit === 'kg') {
    return `${quantity.toLocaleString('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} kg`
  }
  return `${quantity} un`
}
