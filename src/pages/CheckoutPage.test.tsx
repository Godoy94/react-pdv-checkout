import { screen, within } from '@testing-library/react'
import { PRODUCTS } from '../data/products'
import { STORAGE_KEY } from '../state/storage'
import { renderApp } from '../test/utils'

const arroz = PRODUCTS.find((p) => p.name.startsWith('Arroz'))! // R$ 26,90
const cafe = PRODUCTS.find((p) => p.name.startsWith('Café'))! // R$ 19,90

const searchBox = () => screen.getByRole('searchbox', { name: /Buscar produto/ })
const total = () => screen.getByTestId('cart-total').textContent

describe('Frente de caixa', () => {
  it('adiciona produto pelo código de barras com Enter', async () => {
    const { user } = renderApp()
    await user.type(searchBox(), `${arroz.ean}{Enter}`)
    expect(within(screen.getByRole('list', { name: 'Itens da venda' })).getByText(arroz.name)).toBeInTheDocument()
    expect(total()).toBe('R$ 26,90')
    expect(searchBox()).toHaveValue('')
  })

  it('aceita quantidade no formato 3*EAN', async () => {
    const { user } = renderApp()
    await user.type(searchBox(), `3*${cafe.ean}{Enter}`)
    expect(screen.getByRole('textbox', { name: `Quantidade de ${cafe.name}` })).toHaveValue('3')
    expect(total()).toBe('R$ 59,70')
  })

  it('filtra o catálogo pela busca e por categoria', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: /Bebidas/ }))
    const grid = screen.getByRole('list', { name: 'Produtos' })
    expect(within(grid).queryByText(arroz.name)).not.toBeInTheDocument()
    await user.type(searchBox(), 'cerveja')
    expect(within(grid).getAllByRole('listitem')).toHaveLength(1)
  })

  it('informa código não encontrado', async () => {
    const { user } = renderApp()
    await user.type(searchBox(), '7890000000000{Enter}')
    expect(screen.getByRole('status', { name: '' })).toHaveTextContent('Código 7890000000000 não encontrado.')
  })

  it('altera quantidade com os botões e aplica cupom', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: /Adicionar Arroz/ }))
    await user.click(screen.getByRole('button', { name: /Aumentar quantidade de Arroz/ }))
    expect(total()).toBe('R$ 53,80')
    await user.type(screen.getByLabelText('Cupom de desconto'), 'bemvindo10')
    await user.click(screen.getByRole('button', { name: 'Aplicar' }))
    expect(screen.getByText(/Desconto de R\$ 5,38 aplicado/)).toBeInTheDocument()
    expect(total()).toBe('R$ 48,42')
  })

  it('mostra erro para cupom inválido', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: /Adicionar Arroz/ }))
    await user.type(screen.getByLabelText('Cupom de desconto'), 'XYZ')
    await user.click(screen.getByRole('button', { name: 'Aplicar' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Cupom inválido ou expirado.')
  })

  it('aplica desconto percentual no item', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: /Adicionar Arroz/ }))
    await user.click(screen.getByRole('button', { name: 'Desconto' }))
    const dialog = screen.getByRole('dialog', { name: 'Desconto no item' })
    await user.type(within(dialog).getByLabelText('Percentual de desconto'), '10')
    await user.click(within(dialog).getByRole('button', { name: 'Aplicar desconto' }))
    expect(total()).toBe('R$ 24,21')
    expect(screen.getByText('−10%')).toBeInTheDocument()
  })

  it('F4 abre o pagamento e Esc fecha; Esc no caixa pede confirmação para cancelar', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: /Adicionar Arroz/ }))
    await user.keyboard('{F4}')
    expect(screen.getByRole('dialog', { name: 'Pagamento' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await user.keyboard('{Escape}')
    const confirm = screen.getByRole('dialog', { name: 'Cancelar venda?' })
    await user.click(within(confirm).getByRole('button', { name: 'Sim, cancelar venda' }))
    expect(screen.getByText(/Caixa livre/)).toBeInTheDocument()
  })

  it('F2 coloca o foco na busca', async () => {
    const { user } = renderApp()
    await user.click(document.body)
    await user.keyboard('{F2}')
    expect(searchBox()).toHaveFocus()
  })

  it('finaliza venda em dinheiro com troco, mostra o cupom e salva no histórico', async () => {
    const { user } = renderApp()
    await user.type(searchBox(), `${arroz.ean}{Enter}`)
    await user.keyboard('{F4}')
    const dialog = screen.getByRole('dialog', { name: 'Pagamento' })
    await user.type(within(dialog).getByLabelText('Valor recebido do cliente'), '50')
    expect(within(dialog).getByTestId('troco')).toHaveTextContent('R$ 23,10')
    await user.click(within(dialog).getByRole('button', { name: 'Lançar dinheiro' }))
    expect(within(dialog).getByText(/Troco a devolver/)).toHaveTextContent('R$ 23,10')
    await user.click(within(dialog).getByRole('button', { name: 'Finalizar venda' }))

    const receipt = screen.getByRole('article', { name: /Cupom da venda 000001/ })
    expect(within(receipt).getByText('TROCO').nextSibling).toHaveTextContent('R$ 23,10')
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!)
    expect(saved.sales).toHaveLength(1)
    expect(saved.items).toEqual([])
    await user.click(screen.getByRole('button', { name: 'Nova venda' }))
    expect(screen.getByRole('heading', { name: 'Venda nº 000002' })).toBeInTheDocument()
  })

  it('divide o pagamento entre PIX e cartão de crédito parcelado', async () => {
    const { user } = renderApp()
    await user.type(searchBox(), `4*${arroz.ean}{Enter}`) // R$ 107,60
    await user.click(screen.getByRole('button', { name: /^Pagamento F4/ }))
    const dialog = screen.getByRole('dialog', { name: 'Pagamento' })

    await user.click(within(dialog).getByRole('button', { name: /PIX/ }))
    const amount = within(dialog).getByLabelText('Valor nesta forma de pagamento')
    await user.clear(amount)
    await user.type(amount, '40,00')
    await user.click(within(dialog).getByRole('button', { name: 'Gerar QR Code PIX' }))
    expect(within(dialog).getByRole('img', { name: 'QR Code PIX ilustrativo' })).toBeInTheDocument()
    expect((within(dialog).getByLabelText('PIX copia e cola') as HTMLTextAreaElement).value).toMatch(/^000201.*540540\.00/)
    await user.click(within(dialog).getByRole('button', { name: 'Confirmar recebimento do PIX' }))
    expect(within(dialog).getByTestId('restante')).toHaveTextContent('R$ 67,60')

    await user.click(within(dialog).getByRole('button', { name: /crédito/ }))
    await user.selectOptions(within(dialog).getByLabelText('Parcelamento'), '3')
    await user.click(within(dialog).getByRole('button', { name: 'Lançar cartão' }))
    expect(within(dialog).getByTestId('restante')).toHaveTextContent('R$ 0,00')
    await user.click(within(dialog).getByRole('button', { name: 'Finalizar venda' }))

    const receipt = screen.getByRole('article', { name: /Cupom da venda/ })
    expect(within(receipt).getByText('PIX')).toBeInTheDocument()
    expect(within(receipt).getByText('Cartão de crédito 3x')).toBeInTheDocument()
  })

  it('não permite lançar cartão acima do restante', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: /Adicionar Arroz/ }))
    await user.keyboard('{F4}')
    const dialog = screen.getByRole('dialog', { name: 'Pagamento' })
    await user.click(within(dialog).getByRole('button', { name: /débito/ }))
    const amount = within(dialog).getByLabelText('Valor nesta forma de pagamento')
    await user.clear(amount)
    await user.type(amount, '100')
    await user.click(within(dialog).getByRole('button', { name: 'Lançar cartão' }))
    expect(within(dialog).getByRole('alert')).toHaveTextContent('O valor excede o restante a pagar.')
  })
})
