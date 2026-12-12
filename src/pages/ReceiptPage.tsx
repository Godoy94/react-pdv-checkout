import { Link, useParams } from 'react-router-dom'
import { Receipt } from '../components/Receipt'
import { usePdv } from '../hooks/usePdv'

export function ReceiptPage() {
  const { id } = useParams()
  const { state } = usePdv()
  const sale = state.sales.find((s) => s.id === id)

  if (!sale) {
    return (
      <div className="center-page">
        <h1>Venda não encontrada</h1>
        <Link to="/vendas" className="btn">
          Voltar para vendas
        </Link>
      </div>
    )
  }

  return (
    <div className="receipt-page">
      <div className="page-actions no-print">
        <Link to="/vendas" className="btn">
          ← Voltar
        </Link>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          🖨️ Imprimir cupom
        </button>
      </div>
      <h1 className="sr-only">Cupom da venda</h1>
      <Receipt sale={sale} />
    </div>
  )
}
