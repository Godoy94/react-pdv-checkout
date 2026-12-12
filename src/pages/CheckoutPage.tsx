import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CartPanel } from '../components/CartPanel'
import { CategoryFilter } from '../components/CategoryFilter'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { ItemDiscountDialog } from '../components/ItemDiscountDialog'
import { Modal } from '../components/Modal'
import { PaymentDialog } from '../components/PaymentDialog'
import { ProductGrid } from '../components/ProductGrid'
import { ProductSearch } from '../components/ProductSearch'
import { Receipt } from '../components/Receipt'
import { ShortcutBar } from '../components/ShortcutBar'
import { findProductByEan, PRODUCTS } from '../data/products'
import { useHotkeys } from '../hooks/useHotkeys'
import { usePdv } from '../hooks/usePdv'
import { OPERATOR } from '../state/context'
import type { CategoryId, Product } from '../types'
import { formatBRL, formatQuantity } from '../utils/money'
import { buildSale } from '../utils/sales'
import { parseScanInput, searchProducts } from '../utils/search'

type ModalState =
  | { kind: 'payment' }
  | { kind: 'cancel' }
  | { kind: 'discount'; productId: string }
  | { kind: 'receipt'; saleId: string }
  | null

export function CheckoutPage() {
  const { state, dispatch, totals } = usePdv()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryId | 'todas'>('todas')
  const [modal, setModal] = useState<ModalState>(null)
  const [message, setMessage] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)

  const results = useMemo(() => searchProducts(PRODUCTS, query, category), [query, category])
  const empty = state.items.length === 0

  const add = (product: Product, quantity = 1) => {
    dispatch({ type: 'ADD_ITEM', product, quantity })
    setMessage(`${product.name} adicionado (${formatQuantity(quantity, product.unit)}).`)
  }

  const submitSearch = () => {
    const scan = parseScanInput(query)
    if (scan) {
      const product = findProductByEan(scan.code)
      if (product) {
        add(product, scan.quantity)
        setQuery('')
      } else {
        setMessage(`Código ${scan.code} não encontrado.`)
      }
      return
    }
    if (results.length === 1) {
      add(results[0])
      setQuery('')
    } else if (query.trim()) {
      setMessage(results.length === 0 ? 'Nenhum produto encontrado.' : `${results.length} produtos encontrados: selecione um na lista.`)
    }
  }

  const openPayment = () => {
    if (!empty && totals.total > 0) setModal({ kind: 'payment' })
  }

  const finalize = () => {
    const sale = buildSale({ items: state.items, coupon: state.coupon, payments: state.payments, number: state.nextSaleNumber, operator: OPERATOR })
    dispatch({ type: 'COMPLETE_SALE', sale })
    setModal({ kind: 'receipt', saleId: sale.id })
    setMessage(`Venda finalizada: ${formatBRL(sale.total)}.`)
  }

  const newSale = () => {
    setModal(null)
    setQuery('')
    searchRef.current?.focus()
  }

  useHotkeys(
    {
      F2: () => searchRef.current?.focus(),
      F4: openPayment,
      F9: () => navigate('/vendas'),
      Escape: () => {
        if (query) setQuery('')
        else if (!empty) setModal({ kind: 'cancel' })
      },
    },
    modal === null,
  )

  const discountItem = modal?.kind === 'discount' ? state.items.find((i) => i.productId === modal.productId) : undefined
  const receiptSale = modal?.kind === 'receipt' ? state.sales.find((s) => s.id === modal.saleId) : undefined

  return (
    <div className="checkout">
      <h1 className="sr-only">Frente de caixa</h1>
      <section className="catalog panel" aria-labelledby="catalog-title">
        <h2 id="catalog-title" className="sr-only">
          Catálogo de produtos
        </h2>
        <ProductSearch value={query} onChange={setQuery} onSubmit={submitSearch} inputRef={searchRef} />
        <CategoryFilter value={category} onChange={setCategory} />
        <p className="sr-only" role="status" aria-live="polite">
          {message}
        </p>
        <ProductGrid products={results} onAdd={(p) => add(p)} />
      </section>

      <CartPanel onPay={openPayment} onCancel={() => setModal({ kind: 'cancel' })} onDiscount={(productId) => setModal({ kind: 'discount', productId })} />

      <ShortcutBar />

      <div className="mobile-cart-bar" aria-hidden={modal !== null}>
        <a href="#cart-title">
          <span>
            {state.items.length} {state.items.length === 1 ? 'item' : 'itens'} · ver carrinho
          </span>
          <strong>{formatBRL(totals.total)}</strong>
        </a>
        <button type="button" className="btn btn-primary" onClick={openPayment} disabled={empty || totals.total <= 0}>
          Pagamento
        </button>
      </div>

      {modal?.kind === 'payment' && <PaymentDialog onClose={() => setModal(null)} onFinalize={finalize} />}

      {modal?.kind === 'cancel' && (
        <ConfirmDialog
          title="Cancelar venda?"
          message="Todos os itens, cupom e pagamentos lançados nesta venda serão descartados."
          confirmLabel="Sim, cancelar venda"
          onCancel={() => setModal(null)}
          onConfirm={() => {
            dispatch({ type: 'CANCEL_SALE' })
            setMessage('Venda cancelada.')
            newSale()
          }}
        />
      )}

      {discountItem && (
        <ItemDiscountDialog
          item={discountItem}
          onClose={() => setModal(null)}
          onApply={(discount) => {
            dispatch({ type: 'SET_ITEM_DISCOUNT', productId: discountItem.productId, discount })
            setModal(null)
          }}
        />
      )}

      {receiptSale && (
        <Modal title="Venda finalizada" onClose={newSale} size="md">
          <Receipt sale={receiptSale} />
          <div className="modal-actions no-print">
            <button type="button" className="btn" onClick={() => window.print()}>
              🖨️ Imprimir cupom
            </button>
            <button type="button" className="btn btn-primary" onClick={newSale} data-autofocus>
              Nova venda
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
