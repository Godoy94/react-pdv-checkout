import { useState, type FormEvent } from 'react'
import type { CartItem, DiscountType, ItemDiscount } from '../types'
import { discountAmount, lineGross, validateItemDiscount } from '../utils/cart'
import { centsToInput, formatBRL, parseBRL } from '../utils/money'
import { Modal } from './Modal'

interface Props {
  item: CartItem
  onApply: (discount: ItemDiscount | null) => void
  onClose: () => void
}

export function ItemDiscountDialog({ item, onApply, onClose }: Props) {
  const [type, setType] = useState<DiscountType>(item.discount?.type ?? 'percent')
  const [value, setValue] = useState(() =>
    item.discount ? (item.discount.type === 'percent' ? String(item.discount.value) : centsToInput(item.discount.value)) : '',
  )
  const [error, setError] = useState<string | null>(null)

  const parsed = type === 'percent' ? Number(value.replace(',', '.')) : (parseBRL(value) ?? NaN)
  const gross = lineGross(item)
  const preview = Number.isFinite(parsed) && parsed > 0 ? discountAmount(gross, { type, value: parsed }) : 0

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const discount: ItemDiscount = { type, value: parsed }
    const err = validateItemDiscount(item, discount)
    if (err) {
      setError(err)
      return
    }
    onApply(discount)
  }

  return (
    <Modal title={`Desconto no item`} onClose={onClose} size="sm" description={`${item.name} — valor do item ${formatBRL(gross)}`}>
      <form onSubmit={submit} noValidate className="form">
        <fieldset className="segmented">
          <legend className="sr-only">Tipo de desconto</legend>
          <label>
            <input type="radio" name="tipo" checked={type === 'percent'} onChange={() => setType('percent')} /> Percentual (%)
          </label>
          <label>
            <input type="radio" name="tipo" checked={type === 'value'} onChange={() => setType('value')} /> Valor (R$)
          </label>
        </fieldset>
        <label className="field">
          <span>{type === 'percent' ? 'Percentual de desconto' : 'Valor do desconto'}</span>
          <input
            data-autofocus
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={type === 'percent' ? 'Ex.: 10' : 'Ex.: 2,50'}
            aria-invalid={!!error}
          />
        </label>
        <p className="small" aria-live="polite">
          Desconto: <strong>{formatBRL(preview)}</strong> · Novo valor: <strong>{formatBRL(gross - preview)}</strong>
        </p>
        {error && (
          <p className="error small" role="alert">
            {error}
          </p>
        )}
        <div className="modal-actions">
          {item.discount && (
            <button type="button" className="btn btn-ghost" onClick={() => onApply(null)}>
              Remover desconto
            </button>
          )}
          <button type="submit" className="btn btn-primary">
            Aplicar desconto
          </button>
        </div>
      </form>
    </Modal>
  )
}
