import { useEffect, useRef, useState } from 'react'
import { usePdv } from '../hooks/usePdv'
import type { PaymentMethod } from '../types'
import { formatBRL } from '../utils/money'
import { PAYMENT_LABELS, PAYMENT_METHODS } from '../utils/payment'
import { Modal } from './Modal'
import { PaymentForm } from './PaymentForm'

const ICONS: Record<PaymentMethod, string> = { dinheiro: '💵', debito: '💳', credito: '💳', pix: '⚡' }

interface Props {
  onClose: () => void
  onFinalize: () => void
}

export function PaymentDialog({ onClose, onFinalize }: Props) {
  const { state, dispatch, totals, payment } = usePdv()
  const [method, setMethod] = useState<PaymentMethod>('dinheiro')
  const finalizeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (payment.isComplete) finalizeRef.current?.focus()
  }, [payment.isComplete])

  return (
    <Modal title="Pagamento" onClose={onClose} size="lg">
      <div className="payment-summary" aria-live="polite">
        <div>
          <span>Total da venda</span>
          <strong>{formatBRL(totals.total)}</strong>
        </div>
        <div>
          <span>Pago</span>
          <strong>{formatBRL(payment.paid)}</strong>
        </div>
        <div className={payment.remaining > 0 ? 'remaining' : 'remaining done'}>
          <span>Restante</span>
          <strong data-testid="restante">{formatBRL(payment.remaining)}</strong>
        </div>
      </div>

      {payment.remaining > 0 ? (
        <>
          <div className="method-tabs" role="group" aria-label="Forma de pagamento">
            {PAYMENT_METHODS.map((m) => (
              <button key={m} type="button" className="method-tab" aria-pressed={method === m} onClick={() => setMethod(m)}>
                <span aria-hidden="true">{ICONS[m]}</span> {PAYMENT_LABELS[m]}
              </button>
            ))}
          </div>
          <PaymentForm
            key={`${method}-${payment.remaining}`}
            method={method}
            remaining={payment.remaining}
            saleNumber={state.nextSaleNumber}
            onAdd={(p) => dispatch({ type: 'ADD_PAYMENT', payment: p })}
          />
        </>
      ) : (
        <div className="payment-complete" role="status">
          <p>✅ Pagamento completo.</p>
          {payment.change > 0 && (
            <p className="change-big">
              Troco a devolver: <strong>{formatBRL(payment.change)}</strong>
            </p>
          )}
        </div>
      )}

      {state.payments.length > 0 && (
        <section aria-labelledby="pagamentos-lancados" className="payments-list">
          <h3 id="pagamentos-lancados">Pagamentos lançados</h3>
          <ul>
            {state.payments.map((p) => (
              <li key={p.id}>
                <span>
                  {ICONS[p.method]} {PAYMENT_LABELS[p.method]}
                  {p.installments && p.installments > 1 ? ` (${p.installments}x)` : ''}
                  {p.change ? ` · recebido ${formatBRL(p.cashReceived ?? 0)}, troco ${formatBRL(p.change)}` : ''}
                </span>
                <strong>{formatBRL(p.amount)}</strong>
                <button
                  type="button"
                  className="link-btn danger"
                  onClick={() => dispatch({ type: 'REMOVE_PAYMENT', paymentId: p.id })}
                  aria-label={`Estornar pagamento ${PAYMENT_LABELS[p.method]} de ${formatBRL(p.amount)}`}
                >
                  Estornar
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="modal-actions">
        <button type="button" className="btn" onClick={onClose}>
          Voltar ao carrinho
        </button>
        <button ref={finalizeRef} type="button" className="btn btn-success btn-lg" disabled={!payment.isComplete} onClick={onFinalize}>
          Finalizar venda
        </button>
      </div>
    </Modal>
  )
}
