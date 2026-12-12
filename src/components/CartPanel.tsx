import { usePdv } from '../hooks/usePdv'
import { formatBRL } from '../utils/money'
import { CartItemRow } from './CartItemRow'
import { CouponForm } from './CouponForm'

interface Props {
  onPay: () => void
  onCancel: () => void
  onDiscount: (productId: string) => void
}

export function CartPanel({ onPay, onCancel, onDiscount }: Props) {
  const { state, dispatch, totals, payment } = usePdv()
  const empty = state.items.length === 0

  return (
    <section className="cart panel" aria-labelledby="cart-title">
      <header className="panel-header">
        <h2 id="cart-title">Venda nº {String(state.nextSaleNumber).padStart(6, '0')}</h2>
        <span className="badge">
          {state.items.length} {state.items.length === 1 ? 'item' : 'itens'}
        </span>
      </header>

      {empty ? (
        <div className="cart-empty">
          <span aria-hidden="true">🛒</span>
          <p>Caixa livre. Leia um código de barras ou escolha um produto.</p>
        </div>
      ) : (
        <ol className="cart-items" aria-label="Itens da venda">
          {state.items.map((item, i) => (
            <CartItemRow
              key={item.productId}
              item={item}
              index={i}
              onQuantity={(quantity) => dispatch({ type: 'SET_QUANTITY', productId: item.productId, quantity })}
              onRemove={() => dispatch({ type: 'REMOVE_ITEM', productId: item.productId })}
              onDiscount={() => onDiscount(item.productId)}
            />
          ))}
        </ol>
      )}

      <div className="cart-footer">
        <CouponForm />
        <dl className="totals">
          <div>
            <dt>Subtotal</dt>
            <dd>{formatBRL(totals.subtotal)}</dd>
          </div>
          {totals.itemDiscounts > 0 && (
            <div className="discount">
              <dt>Descontos nos itens</dt>
              <dd>−{formatBRL(totals.itemDiscounts)}</dd>
            </div>
          )}
          {totals.couponDiscount > 0 && (
            <div className="discount">
              <dt>Cupom {state.coupon?.code}</dt>
              <dd>−{formatBRL(totals.couponDiscount)}</dd>
            </div>
          )}
          {payment.paid > 0 && (
            <div>
              <dt>Já pago</dt>
              <dd>{formatBRL(payment.paid)}</dd>
            </div>
          )}
          <div className="grand-total">
            <dt>Total</dt>
            <dd aria-live="polite" data-testid="cart-total">
              {formatBRL(totals.total)}
            </dd>
          </div>
        </dl>
        <div className="cart-actions">
          <button type="button" className="btn btn-danger-outline" onClick={onCancel} disabled={empty}>
            Cancelar venda <kbd>Esc</kbd>
          </button>
          <button type="button" className="btn btn-primary btn-lg" onClick={onPay} disabled={empty || totals.total <= 0}>
            Pagamento <kbd>F4</kbd>
          </button>
        </div>
      </div>
    </section>
  )
}
