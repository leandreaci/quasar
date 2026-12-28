# REL-20261228-05 — Relatório de fluxo de caixa

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261228-05` |
| **Data** | 2026-12-28 |
| **Branch** | front `development`, backend `main` |
| **Tipo** | feat |

## Resumo
Nova seção Relatórios na sidebar, com o primeiro relatório: fluxo de caixa, em `/relatorios/fluxo-de-caixa`.

## Arquivos
| Arquivo | Situação |
|---|---|
| `src/pages/Reports/` (página, gráficos, categorias, formatação) | novo |
| `src/services/reportService.ts`, `src/types/report.ts` | novo |
| `src/components/AdminLayout.tsx`, `src/routes.ts` | alterado |
| Backend: `ReportController`, `ReportService`, `CashFlowRequest`, `ReportTest` | novo |
| Backend: `routes/api.php`, `README.md` | alterado |

## Regras
- Saldo no início: tudo o que foi lançado antes do período. Saldo no fim: início + entradas − saídas.
- Agrupado por dia até 62 dias; acima disso, por mês. Período máximo de 5 anos.
- As somas são em centavos, no backend.
- Se a API falhar, os valores aparecem como "—".

## Validação
Lint, tsc e build sem erros; 68 testes no backend; conferência no navegador de 320 a 1440px, com Laravel em MySQL e SQLite. Os totais batem com a soma dos lançamentos.

## Pendências
- Publicar o backend antes do front: a tela depende de `GET /report/cash-flow`.
