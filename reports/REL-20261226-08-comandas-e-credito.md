# REL-20261226-08 — Comandas e crédito da loja

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261226-08` |
| **Data** | 2026-12-26 |
| **Branch** | `development` |
| **Tipo** | feat |

## Resumo
Comandas em `/comandas`: o cliente consome durante a visita e paga no final, em dinheiro ou crédito da loja. O crédito de cada cliente é controlado em `/clientes`.

## Arquivos

| Status | Arquivo | Descrição |
|---|---|---|
| ➕ Novo | `src/pages/Tabs/TabsPage.tsx`, `TabModal.tsx`, `NewTabModal.tsx` | Lista, consumo e pagamento, abertura |
| ➕ Novo | `src/pages/Customers/CreditModal.tsx` | Saldo, lançamento e extrato |
| ➕ Novo | `src/services/tabService.ts`, `creditService.ts` | Serviços mock |
| ➕ Novo | `src/types/tab.ts`, `credit.ts` | Tipos |
| ✏️ Alterado | `src/services/stockService.ts` | `applyStockExits`, usado na venda e na comanda |
| ✏️ Alterado | `src/services/financeService.ts`, `src/pages/Stock/StockPage.tsx` | `addConvenienceSale` compartilhado |
| ✏️ Alterado | `src/services/customerService.ts`, `src/pages/Customers/CustomersPage.tsx` | Crédito na lista e trava de exclusão |
| ✏️ Alterado | `src/utils/format.ts` | `roundMoney`, `normalizeText` |
| ✏️ Alterado | `src/pages/Dashboard/DashboardPage.tsx` | Atalho "Comandas" no painel No balcão |
| ✏️ Alterado | `src/routes.ts`, `src/components/AdminLayout.tsx`, `DESIGN.md` | Rota, menu e documentação |

## Regras de negócio
- Cliente cadastrado tem no máximo uma comanda aberta. Também é possível abrir só com um nome, sem direito a crédito.
- O estoque baixa quando o item entra na comanda e volta quando ele sai ou a comanda é excluída.
- O preço é o do momento em que o item entrou.
- O crédito é usado até onde der; o restante é em dinheiro.
- Só a parte em dinheiro vira entrada no Financeiro. Se esse lançamento falhar, a comanda continua aberta e o crédito não é usado.
- Adicionar ou retirar crédito não altera o caixa. O saldo nunca fica negativo.
- Cliente com comanda aberta ou crédito não pode ser excluído.

## Mock / Backend
- Chaves no localStorage: `quasar_mock_tabs` e `quasar_mock_credit`. Os dados ficam só no navegador em que foram criados.
- A entrada em dinheiro usa a API real (`/transaction`).
- **Migração:** trocar o corpo dos métodos dos serviços. No backend, comanda, estoque e crédito precisam mudar na mesma transação.

## Validação
- `eslint`, `tsc` e build: sem erros.
- Fluxos no navegador contra uma API falsa, incluindo caixa fora do ar, de 320px a 1920px.

## Pendências
- Endpoints de comandas e crédito no backend.
- Pagamento por Pix ou cartão.
