# REL-20261228-06 — Relatório de estoque baixo

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261228-06` |
| **Data** | 2026-12-28 |
| **Branch** | front `development` |
| **Tipo** | feat |

## Resumo
Segundo item da seção Relatórios: itens da conveniência acabando ou esgotados, com sugestão de compra, em `/relatorios/estoque-baixo`.

## Arquivos
| Arquivo | Situação |
|---|---|
| `src/pages/Reports/LowStockPage.tsx` | novo |
| `src/components/AdminLayout.tsx`, `src/routes.ts` | alterado |
| `src/types/stock.ts`, `src/pages/Stock/StockPage.tsx` | alterado (limite de estoque baixo compartilhado) |

## Regras
- Estoque baixo: 5 unidades ou menos, a mesma regra da tela de Estoque. Zero é esgotado.
- Ordem: menor estoque primeiro; no empate, o que mais saiu.
- Comprar = "repor até" (10 por padrão) − estoque atual. O custo usa o custo cadastrado no item.

## Backend
Sem mudanças: usa `GET /stock`.

## Validação
Lint, tsc e build sem erros; conferência no navegador de 320 a 1440px, com dados fictícios.

## Pendências
- O limite é único para todos os itens. Um mínimo por item exige um campo novo no cadastro.
