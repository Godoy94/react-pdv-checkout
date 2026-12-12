import type { PdvState } from './pdvReducer'
import { initialState } from './pdvReducer'

export const STORAGE_KEY = 'pdv-sabia:v1'

type Persisted = Pick<PdvState, 'items' | 'coupon' | 'sales' | 'nextSaleNumber' | 'lastSaleId'>

export function loadState(): PdvState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState
    const data = JSON.parse(raw) as Partial<Persisted>
    return {
      ...initialState,
      items: Array.isArray(data.items) ? data.items : [],
      coupon: data.coupon ?? null,
      sales: Array.isArray(data.sales) ? data.sales : [],
      nextSaleNumber: typeof data.nextSaleNumber === 'number' ? data.nextSaleNumber : 1,
      lastSaleId: data.lastSaleId ?? null,
    }
  } catch {
    return initialState
  }
}

export function saveState(state: PdvState): void {
  const data: Persisted = {
    items: state.items,
    coupon: state.coupon,
    sales: state.sales,
    nextSaleNumber: state.nextSaleNumber,
    lastSaleId: state.lastSaleId,
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Armazenamento indisponível (modo privado/cota): segue apenas em memória.
  }
}
