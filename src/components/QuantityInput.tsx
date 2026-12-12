import { useState } from 'react'
import type { Unit } from '../types'

interface Props {
  quantity: number
  unit: Unit
  label: string
  onCommit: (quantity: number) => void
}

const display = (q: number, unit: Unit) => (unit === 'kg' ? q.toFixed(3).replace('.', ',') : String(q))

/** Campo de quantidade que só confirma ao sair do campo ou pressionar Enter. */
export function QuantityInput({ quantity, unit, label, onCommit }: Props) {
  const [draft, setDraft] = useState(() => display(quantity, unit))

  const commit = () => {
    const value = Number(draft.replace(',', '.'))
    if (Number.isFinite(value) && value > 0) onCommit(value)
    else setDraft(display(quantity, unit))
  }

  return (
    <input
      className="qty-input"
      inputMode={unit === 'kg' ? 'decimal' : 'numeric'}
      aria-label={label}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          commit()
        }
      }}
    />
  )
}
