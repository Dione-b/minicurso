# Monitor de Gastos

Aplicação web de controle financeiro pessoal: cadastro de entradas e saídas, resumo de saldo, filtros por período e tipo, calculadora de gastos e exportação para Excel.

## Funcionalidades

- **Transações**: criar, editar e excluir (com modal de confirmação); descrição, valor, categoria, tipo (entrada/saída) e data.
- **Resumo**: saldo atual, total de entradas e saídas — recalculados em tempo real conforme transações e filtros mudam.
- **Filtros**: abas "Todas / Entradas / Saídas" e período (7 dias, 30 dias ou personalizado com data inicial e final).
- **Calculadora de Gastos**: teclado numérico com subtotal e resultado; botão "Inserir como Transação" pré-preenche o formulário.
- **Exportação Excel**: gera um arquivo `.xlsx` (SheetJS) com Data, Descrição, Categoria, Tipo e Valor (R$).
- **Persistência local**: as transações ficam salvas no `localStorage` do navegador (chave `monitor-gastos:transactions`).
- **Feedback visual**: toasts de sucesso/erro para criação, edição, exclusão e exportação.

## Stack

- [Vite](https://vite.dev/) + React 19 + TypeScript (modo estrito)
- [Zustand](https://zustand-demo.pmnd.rs/) (estado global + persistência)
- [date-fns](https://date-fns.org/) (datas em pt-BR)
- [SheetJS](https://sheetjs.com/) (xlsx)
- CSS Modules + variáveis de tema (design system próprio em `src/styles/global.css`)

## Estrutura

```
src/
├── components/       # ui (Button/Input/Modal/Toast), layout, summary, transaction, calculator, export
├── hooks/            # useFilteredTransactions, useSummary
├── stores/           # transactionStore (persist), filterStore, toastStore
├── styles/           # tema global (reset, variáveis, tipografia)
├── types/            # tipos e interfaces globais
└── utils/            # format (moeda/data), exportExcel
```

## Requisitos

- Node.js 20+

## Como rodar

```bash
npm install       # instala as dependências
npm run dev       # servidor de desenvolvimento (Vite HMR)
npm run build     # build de produção (tsc + vite) → dist/
npm run preview   # pré-visualiza o build de produção
npm run lint      # lint com oxlint
```

## Deploy

A aplicação é estática (SPA) — o output do build fica em `dist/`.

### Vercel

1. Importe o repositório em [vercel.com/new](https://vercel.com/new).
2. Framework preset: **Vite** (detectado automaticamente).
3. Build command: `npm run build` · Output directory: `dist`.
4. Deploy.

### Netlify

1. Importe o repositório em [app.netlify.com](https://app.netlify.com).
2. Build command: `npm run build` · Publish directory: `dist`.
3. Deploy.

## Observações

- Os dados ficam apenas no navegador (localStorage); exporte para Excel antes de limpar os dados do site se quiser um backup.
- Ao exportar, as saídas são gravadas com valor negativo e as entradas com valor positivo na coluna "Valor (R$)".