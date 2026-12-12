import { useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { cartTotals } from '../utils/cart'
import { paymentSummary } from '../utils/payment'
import { PdvContext } from './context'
import { pdvReducer, type PdvState } from './pdvReducer'
import { loadState, saveState } from './storage'

export function PdvProvider({ children, initial }: { children: ReactNode; initial?: PdvState }) {
  const [state, dispatch] = useReducer(pdvReducer, initial, (init) => init ?? loadState())

  useEffect(() => {
    saveState(state)
  }, [state])

  const totals = useMemo(() => cartTotals(state.items, state.coupon), [state.items, state.coupon])
  const payment = useMemo(() => paymentSummary(totals.total, state.payments), [totals.total, state.payments])

  const value = useMemo(() => ({ state, dispatch, totals, payment }), [state, totals, payment])
  return <PdvContext.Provider value={value}>{children}</PdvContext.Provider>
}
