import type { CartItem } from '../types'
import { lineDiscount, lineGross, lineTotal, quantityStep, roundQty } from '../utils/cart'
import { formatBRL } from '../utils/money'
import { QuantityInput } from './QuantityInput'

interface Props {
  item: CartItem
  index: number
  onQuantity: (quantity: number) => void
  onRemove: () => void
  onDiscount: () => void
}

export function CartItemRow({ item, index, onQuantity, onRemove, onDiscount }: Props) {
  const step = quantityStep(item.unit)
  const discount = lineDiscount(item)
  return (
    <li className="cart-item">
      <div className="cart-item-main">
        <span className="cart-item-index" aria-hidden="true">
          {String(index + 1).padStart(3, '0')}
        </span>
        <div className="cart-item-info">
          <span className="cart-item-name">{item.name}</span>
          <span className="cart-item-meta">
            {item.ean} · {formatBRL(item.unitPrice)}/{item.unit}
          </span>
        </div>
        <div className="cart-item-total">
          {discount > 0 && <s className="muted">{formatBRL(lineGross(item))}</s>}
          <strong>{formatBRL(lineTotal(item))}</strong>
        </div>
      </div>
      <div className="cart-item-actions">
        <div className="stepper">
          <button
            type="button"
            className="icon-btn"
            onClick={() => onQuantity(roundQty(item.quantity - step))}
            aria-label={`Diminuir quantidade de ${item.name}`}
          >
            −
          </button>
          <QuantityInput key={item.quantity} quantity={item.quantity} unit={item.unit} label={`Quantidade de ${item.name}`} onCommit={onQuantity} />
          <button
            type="button"
            className="icon-btn"
            onClick={() => onQuantity(roundQty(item.quantity + step))}
            aria-label={`Aumentar quantidade de ${item.name}`}
          >
            +
          </button>
          <span className="muted unit">{item.unit}</span>
        </div>
        {discount > 0 && (
          <span className="badge badge-discount">
            −{item.discount?.type === 'percent' ? `${item.discount.value}%` : formatBRL(discount)}
          </span>
        )}
        <button type="button" className="link-btn" onClick={onDiscount}>
          Desconto
        </button>
        <button type="button" className="link-btn danger" onClick={onRemove} aria-label={`Remover ${item.name}`}>
          Remover
        </button>
      </div>
    </li>
  )
}
