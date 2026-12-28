# REL-20261228-08 — Lista de relatórios

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261228-08` |
| **Data** | 2026-12-28 |
| **Branch** | front `development` |
| **Tipo** | feat |

## Resumo
A sidebar passa a ter um único link, Relatórios, que abre a lista em `/relatorios`. Cada relatório tem uma seta para voltar a ela.

## Arquivos
| Arquivo | Situação |
|---|---|
| `src/pages/Reports/ReportsPage.tsx` | novo |
| `src/components/AdminLayout.tsx`, `src/routes.ts` | alterado |
| `CashFlowPage.tsx`, `TabsReportPage.tsx`, `LowStockPage.tsx` | alterado (botão de voltar) |

## Regras
- Os endereços dos relatórios não mudaram.
- Relatório novo: página, rota, título no `AdminLayout` e item em `ReportsPage`.

## Backend
Sem mudanças.

## Validação
Lint, tsc e build sem erros; navegação conferida de 320 a 1440px.
