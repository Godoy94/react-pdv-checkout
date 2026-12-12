import { CATEGORIES } from '../data/categories'
import type { CategoryId } from '../types'

interface Props {
  value: CategoryId | 'todas'
  onChange: (value: CategoryId | 'todas') => void
}

export function CategoryFilter({ value, onChange }: Props) {
  const options: { id: CategoryId | 'todas'; label: string; emoji: string }[] = [{ id: 'todas', label: 'Todas', emoji: '🏷️' }, ...CATEGORIES]
  return (
    <div className="chips" role="group" aria-label="Filtrar por categoria">
      {options.map((c) => (
        <button key={c.id} type="button" className="chip" aria-pressed={value === c.id} onClick={() => onChange(c.id)}>
          <span aria-hidden="true">{c.emoji}</span> {c.label}
        </button>
      ))}
    </div>
  )
}
