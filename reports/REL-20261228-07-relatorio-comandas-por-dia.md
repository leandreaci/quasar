# REL-20261228-07 — Relatório de comandas por dia

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261228-07` |
| **Data** | 2026-12-28 |
| **Branch** | front `development`, backend `main` |
| **Tipo** | feat |

## Resumo
Terceiro item da seção Relatórios: comandas pagas em cada dia, com totais e detalhes, em `/relatorios/comandas`.

## Arquivos
| Arquivo | Situação |
|---|---|
| `src/pages/Reports/TabsReportPage.tsx` | novo |
| `src/pages/Reports/` (`PeriodFilter`, `period`, `TooltipBox`, `chartStyle`) | novo, extraídos do fluxo de caixa |
| `src/pages/Reports/CashFlowPage.tsx`, `CashFlowCharts.tsx` | alterado (usa as partes compartilhadas) |
| `src/services/reportService.ts`, `src/types/report.ts`, `src/routes.ts`, `src/components/AdminLayout.tsx` | alterado |
| Backend: `TabReportRequest` | novo |
| Backend: `ReportController`, `ReportService`, `CashFlowRequest`, `routes/api.php`, `README.md`, `ReportTest` | alterado |

## Regras
- Conta pelo dia do pagamento, no horário de São Paulo.
- Total = dinheiro + crédito da loja. Só o dinheiro entra no caixa.
- "Sem pagar neste momento" não depende do período.
- Período máximo de 92 dias.

## Validação
Lint, tsc e build sem erros; 70 testes no backend; conferência no navegador de 320 a 1440px, com dados fictícios. O fluxo de caixa foi testado de novo.

## Pendências
- Publicar o backend antes do front: a tela depende de `GET /report/tabs`.
