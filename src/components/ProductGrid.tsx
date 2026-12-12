import type { Product } from '../types'
import { formatBRL } from '../utils/money'

interface Props {
  products: Product[]
  onAdd: (product: Product) => void
}

export function ProductGrid({ products, onAdd }: Props) {
  if (products.length === 0) {
    return <p className="empty">Nenhum produto encontrado. Tente outro nome ou código de barras.</p>
  }
  return (
    <ul className="product-grid" aria-label="Produtos">
      {products.map((p) => (
        <li key={p.id}>
          <button
            type="button"
            className="product-card"
            onClick={() => onAdd(p)}
            aria-label={`Adicionar ${p.name}, ${formatBRL(p.price)}${p.unit === 'kg' ? ' o quilo' : ''}`}
          >
            <span className="product-emoji" aria-hidden="true">
              {p.emoji}
            </span>
            <span className="product-name">{p.name}</span>
            <span className="product-price">
              {formatBRL(p.price)}
              <small>/{p.unit}</small>
            </span>
            <span className="product-ean">{p.ean}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
