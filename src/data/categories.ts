import type { Category } from '../types'

export const CATEGORIES: Category[] = [
  { id: 'hortifruti', label: 'Hortifrúti', emoji: '🥬' },
  { id: 'mercearia', label: 'Mercearia', emoji: '🥫' },
  { id: 'bebidas', label: 'Bebidas', emoji: '🥤' },
  { id: 'laticinios', label: 'Laticínios', emoji: '🧀' },
  { id: 'padaria', label: 'Padaria', emoji: '🥖' },
  { id: 'acougue', label: 'Açougue', emoji: '🥩' },
  { id: 'limpeza', label: 'Limpeza', emoji: '🧽' },
  { id: 'higiene', label: 'Higiene', emoji: '🧴' },
]

export const categoryLabel = (id: string) => CATEGORIES.find((c) => c.id === id)?.label ?? id
