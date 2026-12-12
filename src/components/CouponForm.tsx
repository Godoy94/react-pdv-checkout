import { useState, type FormEvent } from 'react'
import { usePdv } from '../hooks/usePdv'
import { validateCoupon } from '../utils/cart'
import { formatBRL } from '../utils/money'

export function CouponForm() {
  const { state, dispatch, totals } = usePdv()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const result = validateCoupon(code, totals.subtotal - totals.itemDiscounts)
    if (!result.ok) {
      setError(result.error)
      return
    }
    dispatch({ type: 'APPLY_COUPON', coupon: result.coupon })
    setCode('')
    setError(null)
  }

  if (state.coupon) {
    return (
      <div className="coupon-applied">
        <div>
          <span className="badge badge-coupon">🎟️ {state.coupon.code}</span>
          <span className="muted small"> {state.coupon.description}</span>
          {totals.couponWarning && (
            <p className="warning small" role="status">
              ⚠️ Cupom sem efeito: {totals.couponWarning}
            </p>
          )}
          {totals.couponDiscount > 0 && <p className="small success">Desconto de {formatBRL(totals.couponDiscount)} aplicado.</p>}
        </div>
        <button type="button" className="link-btn danger" onClick={() => dispatch({ type: 'REMOVE_COUPON' })}>
          Remover cupom
        </button>
      </div>
    )
  }

  return (
    <form className="coupon-form" onSubmit={submit} noValidate>
      <label htmlFor="cupom" className="sr-only">
        Cupom de desconto
      </label>
      <input
        id="cupom"
        placeholder="Cupom de desconto (ex.: BEMVINDO10)"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        aria-invalid={!!error}
        aria-describedby={error ? 'cupom-erro' : undefined}
        disabled={state.items.length === 0}
      />
      <button type="submit" className="btn" disabled={state.items.length === 0}>
        Aplicar
      </button>
      {error && (
        <p id="cupom-erro" className="error small" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}
