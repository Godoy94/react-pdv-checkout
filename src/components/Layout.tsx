import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { OPERATOR } from '../state/context'

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15_000)
    return () => window.clearInterval(id)
  }, [])
  return (
    <time className="clock" dateTime={now.toISOString()}>
      {now.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })} ·{' '}
      {now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
    </time>
  )
}

export function Layout() {
  return (
    <div className="app">
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <header className="topbar">
        <div className="brand">
          <span className="brand-logo" aria-hidden="true">
            🐦
          </span>
          <div>
            <strong>Sabiá Supermercados</strong>
            <span className="brand-sub">PDV · Frente de caixa</span>
          </div>
        </div>
        <nav aria-label="Navegação principal" className="nav">
          <NavLink to="/" end>
            🛒 Caixa
          </NavLink>
          <NavLink to="/vendas">📊 Vendas do dia</NavLink>
        </nav>
        <div className="topbar-info">
          <span className="operator" title="Operador">
            👤 {OPERATOR}
          </span>
          <Clock />
        </div>
      </header>
      <main id="conteudo" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  )
}
