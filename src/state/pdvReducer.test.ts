import { PRODUCTS } from '../data/products'
import type { Payment, Sale } from '../types'
import { initialState, pdvReducer, type PdvState } from './pdvReducer'
import { loadState, saveState, STORAGE_KEY } from './storage'

const arroz = PRODUCTS[6]
const banana = PRODUCTS[0]
const pay: Payment = { id: 'p1', method: 'pix', amount: 100 }

const add = (state: PdvState, product = arroz, quantity?: number) => pdvReducer(state, { type: 'ADD_ITEM', product, quantity })

describe('pdvReducer', () => {
  it('adiciona item e soma quantidade quando repetido', () => {
    let s = add(initialState)
    s = add(s, arroz, 2)
    expect(s.items).toHaveLength(1)
    expect(s.items[0].quantity).toBe(3)
  })

  it('soma quantidades fracionadas de itens pesados', () => {
    let s = add(initialState, banana, 0.5)
    s = add(s, banana, 0.255)
    expect(s.items[0].quantity).toBe(0.755)
  })

  it('altera quantidade e remove quando zerada', () => {
    let s = add(initialState)
    s = pdvReducer(s, { type: 'SET_QUANTITY', productId: arroz.id, quantity: 5 })
    expect(s.items[0].quantity).toBe(5)
    s = pdvReducer(s, { type: 'SET_QUANTITY', productId: arroz.id, quantity: 0 })
    expect(s.items).toEqual([])
  })

  it('aplica e remove desconto de item', () => {
    let s = add(initialState)
    s = pdvReducer(s, { type: 'SET_ITEM_DISCOUNT', productId: arroz.id, discount: { type: 'percent', value: 5 } })
    expect(s.items[0].discount).toEqual({ type: 'percent', value: 5 })
    s = pdvReducer(s, { type: 'SET_ITEM_DISCOUNT', productId: arroz.id, discount: null })
    expect(s.items[0].discount).toBeNull()
  })

  it('limpa pagamentos quando o carrinho muda', () => {
    let s = add(initialState)
    s = pdvReducer(s, { type: 'ADD_PAYMENT', payment: pay })
    expect(s.payments).toHaveLength(1)
    s = add(s)
    expect(s.payments).toEqual([])
  })

  it('adiciona e remove pagamentos', () => {
    let s = pdvReducer(add(initialState), { type: 'ADD_PAYMENT', payment: pay })
    s = pdvReducer(s, { type: 'REMOVE_PAYMENT', paymentId: 'p1' })
    expect(s.payments).toEqual([])
  })

  it('cancela a venda limpando carrinho, cupom e pagamentos', () => {
    let s = add(initialState)
    s = pdvReducer(s, { type: 'APPLY_COUPON', coupon: { code: 'X', description: '', type: 'value', value: 1, minSubtotal: 0 } })
    s = pdvReducer(s, { type: 'CANCEL_SALE' })
    expect(s).toMatchObject({ items: [], coupon: null, payments: [] })
  })

  it('conclui a venda registrando no histórico e incrementando o número', () => {
    const sale = { id: 'v1', number: 1, createdAt: new Date().toISOString() } as Sale
    const s = pdvReducer(add(initialState), { type: 'COMPLETE_SALE', sale })
    expect(s.items).toEqual([])
    expect(s.sales[0]).toBe(sale)
    expect(s.nextSaleNumber).toBe(2)
    expect(s.lastSaleId).toBe('v1')
  })

  it('carrega vendas ordenadas e ajusta a numeração', () => {
    const older = { id: 'a', number: 10, createdAt: '2026-12-12T10:00:00.000Z' } as Sale
    const newer = { id: 'b', number: 11, createdAt: '2026-12-12T11:00:00.000Z' } as Sale
    const s = pdvReducer(initialState, { type: 'LOAD_SALES', sales: [older, newer] })
    expect(s.sales.map((x) => x.id)).toEqual(['b', 'a'])
    expect(s.nextSaleNumber).toBe(12)
    expect(pdvReducer(s, { type: 'CLEAR_HISTORY' }).sales).toEqual([])
  })
})

describe('persistência', () => {
  it('salva e recarrega o estado sem os pagamentos em andamento', () => {
    const s = pdvReducer(add(initialState), { type: 'ADD_PAYMENT', payment: pay })
    saveState(s)
    const loaded = loadState()
    expect(loaded.items).toEqual(s.items)
    expect(loaded.payments).toEqual([])
  })

  it('ignora dados corrompidos', () => {
    localStorage.setItem(STORAGE_KEY, '{invalido')
    expect(loadState()).toEqual(initialState)
  })
})
