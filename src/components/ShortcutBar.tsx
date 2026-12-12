const SHORTCUTS: [string, string][] = [
  ['F2', 'Buscar produto'],
  ['Enter', 'Adicionar código'],
  ['F4', 'Pagamento'],
  ['Esc', 'Cancelar / fechar'],
  ['F9', 'Vendas do dia'],
]

export function ShortcutBar() {
  return (
    <aside className="shortcut-bar" aria-label="Atalhos de teclado">
      <ul>
        {SHORTCUTS.map(([key, label]) => (
          <li key={key}>
            <kbd>{key}</kbd> {label}
          </li>
        ))}
        <li className="muted">
          Dica: <code>3*EAN</code> lança 3 unidades
        </li>
      </ul>
    </aside>
  )
}
