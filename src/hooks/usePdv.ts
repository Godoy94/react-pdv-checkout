import { useContext } from 'react'
import { PdvContext } from '../state/context'

export function usePdv() {
  const ctx = useContext(PdvContext)
  if (!ctx) throw new Error('usePdv deve ser usado dentro de <PdvProvider>')
  return ctx
}
