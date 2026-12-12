import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { generateDemoSales } from '../data/demoSales'
import { usePdv } from '../hooks/usePdv'
import { OPERATOR } from '../state/context'
import type { PaymentMethod } from '../types'
import { dateKey, formatLongDate, formatTime } from '../utils/date'
import { formatBRL } from '../utils/money'
import { PAYMENT_LABELS, PAYMENT_METHODS } from '../utils/payment'
import { dailySummary, formatSaleNumber, salesOfDay } from '../utils/sales'

const COLORS: Record<PaymentMethod, string> = { dinheiro: '#16a34a', debito: '#2563eb', credito: '#7c3aed', pix: '#0d9488' }

export function SalesHistoryPage() {
  const { state, dispatch } = usePdv()
  const [day, setDay] = useState(() => dateKey(new Date()))
  const [confirmClear, setConfirmClear] = useState(false)

  const summary = useMemo(() => dailySummary(state.sales, day), [state.sales, day])
  const sales = useMemo(() => salesOfDay(state.sales, day), [state.sales, day])
  const maxMethod = Math.max(...Object.values(summary.byMethod), 1)

  const loadDemo = () => {
    const [y, m, d] = day.split('-').map(Number)
    dispatch({ type: 'LOAD_SALES', sales: generateDemoSales(new Date(y, m - 1, d), state.nextSaleNumber, OPERATOR) })
  }

  return (
    <div className="history">
      <header className="page-header">
        <div>
          <h1>Vendas do dia</h1>
          <p className="muted">{formatLongDate(day)}</p>
        </div>
        <div className="page-actions">
          <label className="field inline">
            <span>Data</span>
            <input type="date" value={day} onChange={(e) => e.target.value && setDay(e.target.value)} />
          </label>
          {state.sales.length > 0 && (
            <button type="button" className="btn btn-danger-outline" onClick={() => setConfirmClear(true)}>
              Limpar histórico
            </button>
          )}
        </div>
      </header>

      <section className="cards" aria-label="Resumo do dia">
        <div className="card">
          <span>Vendas</span>
          <strong>{summary.count}</strong>
        </div>
        <div className="card highlight">
          <span>Faturamento</span>
          <strong>{formatBRL(summary.total)}</strong>
        </div>
        <div className="card">
          <span>Ticket médio</span>
          <strong>{formatBRL(summary.averageTicket)}</strong>
        </div>
        <div className="card">
          <span>Descontos concedidos</span>
          <strong>{formatBRL(summary.discounts)}</strong>
        </div>
        <div className="card">
          <span>Troco devolvido</span>
          <strong>{formatBRL(summary.change)}</strong>
        </div>
      </section>

      <div className="history-grid">
        <section className="panel" aria-labelledby="por-forma">
          <h2 id="por-forma">Totais por forma de pagamento</h2>
          <ul className="method-bars">
            {PAYMENT_METHODS.map((m) => {
              const value = summary.byMethod[m]
              const pct = summary.total ? Math.round((value / summary.total) * 100) : 0
              return (
                <li key={m}>
                  <div className="method-bar-label">
                    <span>{PAYMENT_LABELS[m]}</span>
                    <strong>
                      {formatBRL(value)} <small className="muted">({pct}%)</small>
                    </strong>
                  </div>
                  <div className="bar" aria-hidden="true">
                    <span style={{ width: `${(value / maxMethod) * 100}%`, background: COLORS[m] }} />
                  </div>
                </li>
              )
            })}
          </ul>
          <p className="muted small">Valores em dinheiro já descontam o troco devolvido.</p>
        </section>

        <section className="panel" aria-labelledby="lista-vendas">
          <h2 id="lista-vendas">Vendas ({sales.length})</h2>
          {sales.length === 0 ? (
            <div className="empty">
              <p>Nenhuma venda registrada nesta data.</p>
              <button type="button" className="btn btn-primary" onClick={loadDemo}>
                Gerar vendas de exemplo
              </button>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="sales-table">
                <thead>
                  <tr>
                    <th scope="col">Nº</th>
                    <th scope="col">Hora</th>
                    <th scope="col">Itens</th>
                    <th scope="col">Pagamento</th>
                    <th scope="col">Total</th>
                    <th scope="col">
                      <span className="sr-only">Ações</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((s) => (
                    <tr key={s.id}>
                      <td data-label="Nº">{formatSaleNumber(s.number)}</td>
                      <td data-label="Hora">{formatTime(s.createdAt)}</td>
                      <td data-label="Itens">{s.items.length}</td>
                      <td data-label="Pagamento">{[...new Set(s.payments.map((p) => PAYMENT_LABELS[p.method]))].join(' + ')}</td>
                      <td data-label="Total">
                        <strong>{formatBRL(s.total)}</strong>
                      </td>
                      <td>
                        <Link to={`/vendas/${s.id}`} className="link-btn">
                          Ver cupom
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {confirmClear && (
        <ConfirmDialog
          title="Limpar histórico?"
          message="Todas as vendas salvas neste navegador serão apagadas. Esta ação não pode ser desfeita."
          confirmLabel="Apagar vendas"
          onCancel={() => setConfirmClear(false)}
          onConfirm={() => {
            dispatch({ type: 'CLEAR_HISTORY' })
            setConfirmClear(false)
          }}
        />
      )}
    </div>
  )
}
