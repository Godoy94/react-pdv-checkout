import type { CartItem, Coupon, ItemDiscount, Payment, Product, Sale } from '../types'
import { createCartItem, normalizeQuantity, roundQty } from '../utils/cart'

export interface PdvState {
  items: CartItem[]
  coupon: Coupon | null
  payments: Payment[]
  sales: Sale[]
  nextSaleNumber: number
  lastSaleId: string | null
}

export const initialState: PdvState = {
  items: [],
  coupon: null,
  payments: [],
  sales: [],
  nextSaleNumber: 1,
  lastSaleId: null,
}

export type PdvAction =
  | { type: 'ADD_ITEM'; product: Product; quantity?: number }
  | { type: 'SET_QUANTITY'; productId: string; quantity: number }
  | { type: 'REMOVE_ITEM'; productId: string }
  | { type: 'SET_ITEM_DISCOUNT'; productId: string; discount: ItemDiscount | null }
  | { type: 'APPLY_COUPON'; coupon: Coupon }
  | { type: 'REMOVE_COUPON' }
  | { type: 'ADD_PAYMENT'; payment: Payment }
  | { type: 'REMOVE_PAYMENT'; paymentId: string }
  | { type: 'CANCEL_SALE' }
  | { type: 'COMPLETE_SALE'; sale: Sale }
  | { type: 'LOAD_SALES'; sales: Sale[] }
  | { type: 'CLEAR_HISTORY' }

/** Qualquer alteração no carrinho invalida pagamentos já lançados. */
const withCart = (state: PdvState, items: CartItem[]): PdvState => ({ ...state, items, payments: [] })

export function pdvReducer(state: PdvState, action: PdvAction): PdvState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const qty = action.quantity ?? 1
      const existing = state.items.find((i) => i.productId === action.product.id)
      if (existing) {
        return withCart(
          state,
          state.items.map((i) =>
            i.productId === action.product.id ? { ...i, quantity: normalizeQuantity(roundQty(i.quantity + qty), i.unit) } : i,
          ),
        )
      }
      const item = createCartItem(action.product, qty)
      if (item.quantity <= 0) return state
      return withCart(state, [...state.items, item])
    }
    case 'SET_QUANTITY': {
      if (!(action.quantity > 0)) return withCart(state, state.items.filter((i) => i.productId !== action.productId))
      return withCart(
        state,
        state.items.map((i) => (i.productId === action.productId ? { ...i, quantity: normalizeQuantity(action.quantity, i.unit) } : i)),
      )
    }
    case 'REMOVE_ITEM':
      return withCart(state, state.items.filter((i) => i.productId !== action.productId))
    case 'SET_ITEM_DISCOUNT':
      return withCart(
        state,
        state.items.map((i) => (i.productId === action.productId ? { ...i, discount: action.discount } : i)),
      )
    case 'APPLY_COUPON':
      return { ...state, coupon: action.coupon, payments: [] }
    case 'REMOVE_COUPON':
      return { ...state, coupon: null, payments: [] }
    case 'ADD_PAYMENT':
      return { ...state, payments: [...state.payments, action.payment] }
    case 'REMOVE_PAYMENT':
      return { ...state, payments: state.payments.filter((p) => p.id !== action.paymentId) }
    case 'CANCEL_SALE':
      return { ...state, items: [], coupon: null, payments: [] }
    case 'COMPLETE_SALE':
      return {
        ...state,
        items: [],
        coupon: null,
        payments: [],
        sales: [action.sale, ...state.sales],
        nextSaleNumber: Math.max(state.nextSaleNumber, action.sale.number) + 1,
        lastSaleId: action.sale.id,
      }
    case 'LOAD_SALES': {
      const sales = [...action.sales, ...state.sales].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      const maxNumber = sales.reduce((m, s) => Math.max(m, s.number), 0)
      return { ...state, sales, nextSaleNumber: Math.max(state.nextSaleNumber, maxNumber + 1) }
    }
    case 'CLEAR_HISTORY':
      return { ...state, sales: [], lastSaleId: null }
    default:
      return state
  }
}
