# REL-20261228-09 — Projeções e ideias

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261228-09` |
| **Data** | 2026-12-28 |
| **Branch** | front `development`, backend `main` |
| **Tipo** | feat |

## Resumo
Quarto relatório: previsão do caixa para 30, 60 e 90 dias e sugestões para vender mais e lucrar mais, em `/relatorios/projecoes`.

## Arquivos
| Arquivo | Situação |
|---|---|
| `src/pages/Reports/ForecastPage.tsx`, `forecastIdeas.ts` | novo |
| `ReportsPage.tsx`, `cashFlowFormat.ts`, `reportService.ts`, `types/report.ts`, `routes.ts`, `AdminLayout.tsx` | alterado |
| Backend: `ForecastService`, `ForecastTest` | novo |
| Backend: `ReportController`, `routes/api.php`, `README.md` | alterado |

## Regras da projeção
- Média diária das últimas 12 semanas, em semanas completas e sem contar hoje.
- Histórico mínimo: 14 dias para projetar 30, 28 para 60 e 42 para 90.
- Faixa provável: deve conter o resultado em 8 de cada 10 vezes, se o ritmo não mudar.
- Saques da LigaSegura não contam como gasto, mas reduzem o saldo do caixa.

## Regras das ideias
- Repor: item que vende e acaba em até 14 dias.
- Preço: margem abaixo de 35%.
- Comandas sem pagar há mais de um dia.
- Dia fraco: exige 28 dias de histórico e só considera o balcão, sem pedidos on-line.
- Clientes sem comanda paga há mais de 30 dias.
- Crédito em aberto, itens parados há mais de 30 dias e itens que mais dão lucro.

## Validação
Lint, tsc e build sem erros; 77 testes no backend; conferência no navegador de 320 a 1440px, com dados fictícios, em MySQL e SQLite.

## Pendências
- Publicar o backend e rodar a migration de `orders` antes do front.
- As saídas do estoque não têm data: a média por item é desde o cadastro.
