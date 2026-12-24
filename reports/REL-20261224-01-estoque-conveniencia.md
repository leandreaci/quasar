# REL-20261224-01 — Estoque Conveniência

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261224-01` |
| **Data** | 2026-12-24 |
| **Branch** | `development` |
| **Tipo** | feat |
| **Origem** | Aba `ESTOQUE_CONVENIENCIA` de `guidelines/controle_financeiro_void.xlsx` |

## Resumo
Esta release adiciona o módulo de estoque da conveniência (bebidas, acessórios, suplementos) na rota `/estoque`, com backend **mockado** em `localStorage`.

## Arquivos

| Status | Arquivo | Descrição |
|---|---|---|
| ➕ Novo | `src/types/stock.ts` | Tipos `StockItem`, `StockItemWithMetrics`, `StockCategory`, `StockMovementType` |
| ➕ Novo | `src/services/stockService.ts` | Serviço mock: CRUD, `registerMovement` e `withMetrics` |
| ➕ Novo | `src/pages/Stock/StockPage.tsx` | Página com cards, tabela, formulário e modal de movimentação |
| ✏️ Alterado | `src/routes.ts` | Adicionada a rota `estoque` |
| ✏️ Alterado | `src/components/AdminLayout.tsx` | Menu "Estoque" ativado e título "Estoque Conveniência" |

## Regras de negócio (mesmas fórmulas da planilha)

| Coluna planilha | Campo | Fórmula |
|---|---|---|
| E — Margem Bruta Unit. | `grossMargin` | `salePrice - unitCost` |
| F — Margem % | `marginPercent` | `salePrice > 0 ? grossMargin / salePrice : 0` |
| J — Estoque Atual | `currentStock` | `initialQty + entriesQty - exitsQty` |
| K — Valor em Estoque | `stockValue` | `currentStock * unitCost` |

- Uma saída não pode ser maior que o estoque atual.
- A página alerta estoque baixo quando o estoque atual é de 5 unidades ou menos (`LOW_STOCK_THRESHOLD`).

## Funcionalidades
- Cards de resumo: valor em estoque, unidades, margem média e itens com estoque baixo.
- Busca por nome e filtro por categoria.
- Cadastro e edição com react-hook-form + yup.
- Exclusão com confirmação.
- Registro de entradas e saídas de unidades por item.

## Mock / Backend
- Chave no localStorage: `quasar_mock_stock`. Os dados iniciais são os 7 itens da planilha.
- Latência simulada: 300 ms.
- **Migração:** trocar o corpo dos métodos do `stockService` por chamadas `api.*('/stock')`. As assinaturas não mudam.

## Validação
- `eslint`: sem erros nos arquivos novos.
- `tsc -b`: aparece apenas o aviso TS6305, que vem da configuração do projeto. Não há erros de tipo.

## Pendências
- Endpoint real `/stock` no backend.
- Integrar as saídas (vendas) ao Financeiro (`transactions`).
