import type { CategoryId, Product } from '../types'

export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

/** Filtra produtos por nome (sem acentos) ou código de barras e por categoria. */
export function searchProducts(products: Product[], query: string, category: CategoryId | 'todas' = 'todas'): Product[] {
  const q = normalize(query)
  return products.filter((p) => {
    if (category !== 'todas' && p.category !== category) return false
    if (!q) return true
    if (/^\d+$/.test(q)) return p.ean.includes(q) || p.id.includes(q)
    return q.split(/\s+/).every((term) => normalize(p.name).includes(term))
  })
}

export interface ScanInput {
  quantity: number
  code: string
}

/**
 * Interpreta a entrada do leitor/operador no formato "EAN" ou "quantidade*EAN"
 * (ex.: "3*7891234567895" ou "0,350*789..." para itens pesados).
 */
export function parseScanInput(raw: string): ScanInput | null {
  const s = raw.trim()
  const match = /^(?:(\d+(?:[.,]\d{1,3})?)\s*[*xX]\s*)?(\d{8,14})$/.exec(s)
  if (!match) return null
  const quantity = match[1] ? Number(match[1].replace(',', '.')) : 1
  if (!(quantity > 0)) return null
  return { quantity, code: match[2] }
}
