import type { Sale } from '../types'
import { formatDateTime } from '../utils/date'
import { formatBRL, formatQuantity } from '../utils/money'
import { PAYMENT_LABELS } from '../utils/payment'
import { formatSaleNumber } from '../utils/sales'

/** Cupom (não fiscal) da venda, com layout de bobina térmica e estilos de impressão. */
export function Receipt({ sale }: { sale: Sale }) {
  return (
    <article className="receipt printable" aria-label={`Cupom da venda ${formatSaleNumber(sale.number)}`}>
      <header className="receipt-header">
        <strong>SABIÁ SUPERMERCADOS</strong>
        <span>Av. das Palmeiras, 1000 · Cotia/SP</span>
        <span>CNPJ 00.000.000/0001-00 (fictício)</span>
        <span className="receipt-title">CUPOM NÃO FISCAL</span>
      </header>
      <p className="receipt-line">
        <span>Venda nº {formatSaleNumber(sale.number)}</span>
        <span>{formatDateTime(sale.createdAt)}</span>
      </p>
      <hr />
      <table className="receipt-items">
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col">Qtd × Unit.</th>
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {sale.items.map((i, idx) => (
            <tr key={i.productId}>
              <td>
                {String(idx + 1).padStart(3, '0')} {i.name}
                {i.discountAmount > 0 && <small> desc. −{formatBRL(i.discountAmount)}</small>}
              </td>
              <td>
                {formatQuantity(i.quantity, i.unit)} × {formatBRL(i.unitPrice)}
              </td>
              <td>{formatBRL(i.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <hr />
      <dl className="receipt-totals">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatBRL(sale.subtotal)}</dd>
        </div>
        {sale.itemDiscounts > 0 && (
          <div>
            <dt>Descontos nos itens</dt>
            <dd>−{formatBRL(sale.itemDiscounts)}</dd>
          </div>
        )}
        {sale.couponDiscount > 0 && (
          <div>
            <dt>Cupom {sale.couponCode}</dt>
            <dd>−{formatBRL(sale.couponDiscount)}</dd>
          </div>
        )}
        <div className="receipt-total">
          <dt>TOTAL</dt>
          <dd>{formatBRL(sale.total)}</dd>
        </div>
      </dl>
      <hr />
      <dl className="receipt-totals">
        {sale.payments.map((p) => (
          <div key={p.id}>
            <dt>
              {PAYMENT_LABELS[p.method]}
              {p.installments && p.installments > 1 ? ` ${p.installments}x` : ''}
            </dt>
            <dd>{formatBRL(p.method === 'dinheiro' ? (p.cashReceived ?? p.amount) : p.amount)}</dd>
          </div>
        ))}
        {sale.change > 0 && (
          <div className="receipt-total">
            <dt>TROCO</dt>
            <dd>{formatBRL(sale.change)}</dd>
          </div>
        )}
      </dl>
      <hr />
      <footer className="receipt-footer">
        <span>Operador: {sale.operator}</span>
        <span>Obrigado pela preferência! Volte sempre 🐦</span>
        <span>Documento sem valor fiscal — projeto de demonstração.</span>
      </footer>
    </article>
  )
}
