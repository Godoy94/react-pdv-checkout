import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Modal } from './Modal'

describe('Modal', () => {
  it('é acessível, foca o primeiro campo e fecha com Esc', async () => {
    const onClose = vi.fn()
    render(
      <Modal title="Teste" onClose={onClose} description="Descrição">
        <input aria-label="Campo" />
        <button type="button">Ok</button>
      </Modal>,
    )
    const dialog = screen.getByRole('dialog', { name: 'Teste' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleDescription('Descrição')
    expect(screen.getByRole('button', { name: 'Fechar (Esc)' })).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('prioriza elemento com data-autofocus e prende o foco com Tab', async () => {
    render(
      <Modal title="Teste" onClose={() => {}}>
        <button type="button">Primeiro</button>
        <button type="button" data-autofocus>
          Último
        </button>
      </Modal>,
    )
    expect(screen.getByRole('button', { name: 'Último' })).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Fechar (Esc)' })).toHaveFocus()
  })
})
