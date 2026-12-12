import { createContext, type Dispatch } from 'react'
import type { CartTotals } from '../utils/cart'
import type { PaymentSummary } from '../utils/payment'
import type { PdvAction, PdvState } from './pdvReducer'

export const OPERATOR = 'Caixa 01 · Gustavo'

export interface PdvContextValue {
  state: PdvState
  dispatch: Dispatch<PdvAction>
  totals: CartTotals
  payment: PaymentSummary
}

export const PdvContext = createContext<PdvContextValue | null>(null)
