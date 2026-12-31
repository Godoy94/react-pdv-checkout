# 🛒 PDV Sabiá — react-pdv-checkout

[![CI](https://github.com/Godoy94/react-pdv-checkout/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/react-pdv-checkout/actions/workflows/ci.yml)

**Frente de caixa (PDV) web** para varejo/supermercado, feita com **React 19**, **TypeScript** e **Vite**, para a loja fictícia **Sabiá Supermercados**. O operador lança produtos pelo nome ou código de barras (EAN), aplica descontos por item e cupom na venda, recebe em **dinheiro (com troco)**, **cartão de débito**, **cartão de crédito parcelado**, **PIX** ou **dividindo entre várias formas**, emite o **cupom** para impressão e acompanha o **resumo de vendas do dia**.

Tudo roda no navegador com dados mock locais e `localStorage`: não precisa de backend nem de chave de API.

![Frente de caixa do PDV Sabiá](docs/screenshot.png)

## ✨ Funcionalidades

- **Catálogo de produtos** (42 itens mock com EAN-13 válido) com busca por nome (ignora acentos e maiúsculas) ou por código de barras, além de filtro por categoria (Hortifrúti, Mercearia, Bebidas, Laticínios, Padaria, Açougue, Limpeza e Higiene).
- **Leitura de código de barras**: digite ou "bipe" o EAN e pressione `Enter` para lançar o item. Use `3*EAN` para lançar várias unidades ou `0,350*EAN` para itens pesados.
- **Carrinho** com itens por unidade e por quilo (3 casas decimais), botões `+`/`−`, edição direta da quantidade e remoção.
- **Descontos por item**, em percentual ou em valor, com prévia do novo preço e validação (não passa de 100% nem do valor do item).
- **Cupom de desconto na venda** (`BEMVINDO10`, `SABIA5`, `CLUBE15`) com valor mínimo de compra. Se o carrinho mudar e o cupom deixar de valer, o desconto sai automaticamente e aparece um aviso.
- **Pagamento**:
  - **Dinheiro** com cálculo de **troco** e atalhos de cédulas sugeridas;
  - **Cartão de débito**;
  - **Cartão de crédito** com **parcelamento** em até 12x sem juros (parcela mínima de R$ 10,00), sem perder centavos no arredondamento;
  - **PIX** com código "copia e cola" no padrão EMV/BR Code (CRC16 calculado) e um **QR Code ilustrativo** gerado localmente com chave fictícia;
  - **Pagamento dividido** entre várias formas, com total pago, restante, estorno de um pagamento lançado e troco total.
- **Cupom não fiscal** com itens, descontos, formas de pagamento e troco, com layout de bobina térmica e CSS de impressão (`window.print()` imprime só o cupom).
- **Vendas do dia** salvas no `localStorage`: quantidade de vendas, faturamento, ticket médio, descontos concedidos, troco devolvido e **totais por forma de pagamento** (o dinheiro já desconta o troco), com filtro por data, consulta e reimpressão do cupom, limpeza do histórico e um botão para gerar vendas de exemplo.
- **Atalhos de teclado** para agilizar o operador:

  | Tecla | Ação |
  |---|---|
  | `F2` | Focar a busca de produtos |
  | `Enter` | Lançar o código lido / único resultado |
  | `F4` | Abrir o pagamento |
  | `Esc` | Limpar a busca, cancelar a venda (com confirmação) ou fechar diálogos |
  | `F9` | Ir para as vendas do dia |

- **Persistência**: o carrinho em andamento e o histórico continuam lá depois de recarregar a página.
- **Formatação BRL** com `Intl.NumberFormat`. Os valores são guardados em **centavos inteiros**, o que evita erros de ponto flutuante (ex.: 0,350 kg × R$ 12,90).
- **Acessibilidade**: link "pular para o conteúdo", diálogos com `aria-modal`, foco inicial, prisão de foco e `Esc`, regiões `aria-live` para total, troco e mensagens, botões de filtro com `aria-pressed`, rótulos em todos os campos e foco visível.
- **Responsivo**: duas colunas no desktop e uma coluna no tablet e no celular, com uma barra fixa de total e pagamento no rodapé.

| Pagamento dividido (PIX + dinheiro com troco) | Cupom da venda |
|---|---|
| ![Pagamento](docs/pagamento.png) | ![Cupom](docs/cupom.png) |

![Vendas do dia](docs/vendas.png)

## 🛠️ Stack

- [React 19](https://react.dev/) com **Context API + `useReducer`** para o estado do PDV
- [TypeScript](https://www.typescriptlang.org/) (modo `strict`)
- [Vite](https://vite.dev/)
- [React Router](https://reactrouter.com/)
- [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/) + jsdom
- ESLint (typescript-eslint, react-hooks)
- GitHub Actions (CI)

## 📁 Estrutura de pastas

```
react-pdv-checkout/
├── .github/workflows/ci.yml   # Pipeline de CI (lint, testes e build)
├── docs/                      # Capturas de tela
├── public/                    # Favicon
├── src/
│   ├── components/            # Carrinho, catálogo, busca, pagamento, PIX, cupom, modal...
│   ├── data/                  # Produtos, categorias, cupons e vendas de exemplo (mock)
│   ├── hooks/                 # usePdv (contexto) e useHotkeys (atalhos de teclado)
│   ├── pages/                 # Caixa, Vendas do dia, Cupom e 404 (+ testes de componentes)
│   ├── state/                 # Reducer do PDV, Context Provider e persistência no localStorage
│   ├── test/                  # Setup e utilitários de teste
│   ├── types/                 # Tipos do domínio (produto, item, pagamento, venda...)
│   ├── utils/                 # Regras de carrinho, cupom, pagamento/troco, PIX, EAN, busca, resumo diário (+ testes)
│   ├── App.tsx                # Rotas
│   ├── main.tsx               # Ponto de entrada
│   └── styles.css             # Estilos, responsividade e impressão
├── index.html
├── package.json
└── vite.config.ts
```

## 🚀 Como executar

Pré-requisito: Node.js 20 ou superior.

```bash
# Instalar dependências
npm install

# Ambiente de desenvolvimento (http://localhost:5173)
npm run dev

# Testes (Vitest, execução única)
npm test

# Build de produção (gera a pasta dist/)
npm run build

# Pré-visualizar o build
npm run preview

# Lint
npm run lint
```

## 🧪 Testes

São 88 testes, entre unitários e de componentes:

- **Regras de negócio**: subtotal, descontos por item, cupom com valor mínimo, arredondamento de itens pesados, troco, parcelamento, validação de pagamentos, pagamento dividido, payload PIX com CRC16, validação de EAN-13, busca e resumo diário por forma de pagamento.
- **Reducer e persistência**: adicionar, alterar e remover itens, limpar pagamentos quando o carrinho muda, concluir e cancelar a venda, e lidar com dados corrompidos no `localStorage`.
- **Componentes**: leitura por EAN e `3*EAN`, filtros, cupom inválido, desconto no item, atalhos `F2`, `F4` e `Esc`, venda em dinheiro com troco até o cupom, venda dividida entre PIX e crédito em 3x, histórico do dia e acessibilidade do modal.

## 📝 Observações

- Loja, CNPJ, chave PIX e produtos são **fictícios**. O código PIX segue o formato do BR Code, mas o QR Code exibido é só ilustrativo.
- O cupom gerado é **não fiscal** e existe apenas para demonstração.

---

Desenvolvido por [Gustavo Godoy](https://github.com/Godoy94) · [LinkedIn](https://www.linkedin.com/in/gustavogodoy1994/)
