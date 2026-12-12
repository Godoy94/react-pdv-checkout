/** Valores monetários são sempre armazenados em centavos (inteiros). */
export type Cents = number

export type CategoryId =
  | 'hortifruti'
  | 'mercearia'
  | 'bebidas'
  | 'laticinios'
  | 'padaria'
  | 'acougue'
  | 'limpeza'
  | 'higiene'

export interface Category {
  id: CategoryId
  label: string
  emoji: string
}

export type Unit = 'un' | 'kg'

export interface Product {
  id: string
  name: string
  ean: string
  price: Cents
  category: CategoryId
  unit: Unit
  emoji: string
}

export type DiscountType = 'percent' | 'value'

export interface ItemDiscount {
  type: DiscountType
  /** Percentual (0–100) quando `percent`, centavos quando `value`. */
  value: number
}

export interface CartItem {
  productId: string
  name: string
  ean: string
  unit: Unit
  unitPrice: Cents
  quantity: number
  discount: ItemDiscount | null
}

export interface Coupon {
  code: string
  description: string
  type: DiscountType
  value: number
  minSubtotal: Cents
}

export type PaymentMethod = 'dinheiro' | 'debito' | 'credito' | 'pix'

export interface Payment {
  id: string
  method: PaymentMethod
  /** Valor abatido da venda (líquido, sem o troco). */
  amount: Cents
  /** Apenas dinheiro: valor entregue pelo cliente. */
  cashReceived?: Cents
  /** Apenas dinheiro: troco devolvido. */
  change?: Cents
  /** Apenas crédito: número de parcelas. */
  installments?: number
  /** Apenas PIX: código copia e cola (simulado). */
  pixCode?: string
}

export interface SaleItem extends CartItem {
  gross: Cents
  discountAmount: Cents
  total: Cents
}

export interface Sale {
  id: string
  number: number
  createdAt: string
  operator: string
  items: SaleItem[]
  subtotal: Cents
  itemDiscounts: Cents
  couponCode: string | null
  couponDiscount: Cents
  total: Cents
  payments: Payment[]
  change: Cents
}
