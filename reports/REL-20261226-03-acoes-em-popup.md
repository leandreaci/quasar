# REL-20261226-03 — Ações em popup

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261226-03` |
| **Data** | 2026-12-26 |
| **Branch** | `development` |
| **Tipo** | refactor |

## Resumo
Lançar no caixa, criar transação e cadastrar itens agora abrem em popup, e as listagens ficam limpas.

## Arquivos

| Status | Arquivo | Descrição |
|---|---|---|
| ➕ Novo | `src/components/ui/Modal.tsx` | Popup compartilhado |
| ➕ Novo | `src/components/TransactionModal.tsx` | Formulário de nova transação em popup |
| ➖ Removido | `src/pages/Finance/NewTransactionPage.tsx` | Substituído pelo popup |
| ✏️ Alterado | `src/routes.ts`, `src/components/AdminLayout.tsx` | Rota `/finance/new` removida |
| ✏️ Alterado | `src/pages/Finance/FinancePage.tsx`, `src/pages/Dashboard/DashboardPage.tsx` | "Nova transação" abre o popup e atualiza a lista ao salvar |
| ✏️ Alterado | `src/pages/Stock/StockPage.tsx` | Painel lateral removido; venda, item e entrada em popup |
| ✏️ Alterado | `src/components/ui/index.tsx` | Avisos aparecem acima do popup |
| ✏️ Alterado | `DESIGN.md` | Regra de uso do popup |

## Regras de negócio
- Sem alterações no cálculo da venda ou no lançamento.
- Tirar o último item da venda fecha o popup.

## Mock / Backend
- Sem alterações. Testado contra uma API falsa em memória.

## Validação
- `eslint`, `tsc` e build: sem erros.
- 37 verificações de fluxo no navegador e auditoria de layout de 320px a 1920px, com os popups abertos.

## Pendências
- Categorias, Torneios e Usuários ainda têm o formulário ao lado da lista.
