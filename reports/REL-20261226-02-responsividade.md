# REL-20261226-02 — Responsividade

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261226-02` |
| **Data** | 2026-12-26 |
| **Branch** | `development` |
| **Tipo** | fix |

## Resumo
Todas as telas foram conferidas de 320px a 1920px, e os problemas de layout encontrados foram corrigidos.

## Arquivos

| Status | Arquivo | Descrição |
|---|---|---|
| ✏️ Alterado | `src/pages/Stock/StockPage.tsx` | Colunas conforme a largura da lista; barra da venda some quando o painel aparece |
| ✏️ Alterado | `src/pages/Finance/FinancePage.tsx` | Filtros quebram linha; datas não são mais cortadas |
| ✏️ Alterado | `src/pages/Users/UsersPage.tsx` | Confirmação de exclusão em linha própria no celular |
| ✏️ Alterado | `src/components/AdminLayout.tsx` | Menu rola em telas baixas; "Sair" sempre visível |
| ✏️ Alterado | `src/components/TransactionList.tsx`, `src/pages/Dashboard/DashboardPage.tsx` | Ajustes para telas estreitas |
| ✏️ Alterado | `src/components/ui/` | Alvos de toque com pelo menos 40px de altura |
| ✏️ Alterado | `DESIGN.md` | Regras de layout atualizadas |

## Regras de negócio
- Sem alterações.

## Mock / Backend
- Sem alterações. Testado contra uma API falsa em memória.

## Validação
- `eslint`, `tsc` e build: sem erros.
- Larguras: 320, 360, 390, 600, 768, 844 (deitado), 1024, 1280 e 1920px, no Chrome.

## Pendências
- Conferir em aparelhos reais, principalmente no Safari do iPhone.
