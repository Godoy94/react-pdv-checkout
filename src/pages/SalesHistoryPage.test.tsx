import { screen, within } from '@testing-library/react'
import { renderApp } from '../test/utils'

describe('Vendas do dia', () => {
  it('mostra estado vazio e gera vendas de exemplo com resumo por forma de pagamento', async () => {
    const { user } = renderApp('/vendas')
    expect(screen.getByText('Nenhuma venda registrada nesta data.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Gerar vendas de exemplo' }))

    const summary = screen.getByRole('region', { name: 'Resumo do dia' })
    expect(within(summary).getByText('Vendas').nextSibling).toHaveTextContent('7')
    expect(screen.getByRole('heading', { name: 'Vendas (7)' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Ver cupom' })).toHaveLength(7)
    const methods = screen.getByRole('region', { name: 'Totais por forma de pagamento' })
    expect(within(methods).getByText('PIX')).toBeInTheDocument()
  })

  it('abre o cupom de uma venda e limpa o histórico com confirmação', async () => {
    const { user } = renderApp('/vendas')
    await user.click(screen.getByRole('button', { name: 'Gerar vendas de exemplo' }))
    await user.click(screen.getAllByRole('link', { name: 'Ver cupom' })[0])
    expect(screen.getByRole('article', { name: /Cupom da venda/ })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: /Voltar/ }))
    await user.click(screen.getByRole('button', { name: 'Limpar histórico' }))
    await user.click(screen.getByRole('button', { name: 'Apagar vendas' }))
    expect(screen.getByText('Nenhuma venda registrada nesta data.')).toBeInTheDocument()
  })

  it('exibe página de venda não encontrada', () => {
    renderApp('/vendas/inexistente')
    expect(screen.getByRole('heading', { name: 'Venda não encontrada' })).toBeInTheDocument()
  })
})
