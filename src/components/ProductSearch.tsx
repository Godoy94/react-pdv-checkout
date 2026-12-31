import type { FormEvent, RefObject } from 'react'

interface Props {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  inputRef: RefObject<HTMLInputElement | null>
}

export function ProductSearch({ value, onChange, onSubmit, inputRef }: Props) {
  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit()
  }
  return (
    <form className="search" role="search" onSubmit={submit}>
      <label htmlFor="busca-produto" className="search-label">
        Buscar produto <kbd>F2</kbd>
      </label>
      <div className="search-row">
        <span aria-hidden="true" className="search-icon">
          🔎
        </span>
        <input
          id="busca-produto"
          ref={inputRef}
          type="search"
          autoComplete="off"
          placeholder="Nome ou código de barras (EAN). Ex.: café, 7890012341375, 3*7890012341375"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby="busca-ajuda"
        />
        <button type="submit" className="btn btn-primary">
          Adicionar
        </button>
      </div>
      <p id="busca-ajuda" className="sr-only">
        Pressione Enter para adicionar o produto pelo código de barras ou o único resultado da busca.
      </p>
    </form>
  )
}
