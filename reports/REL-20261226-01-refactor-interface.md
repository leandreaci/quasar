# REL-20261226-01 — Refactor da interface

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261226-01` |
| **Data** | 2026-12-26 |
| **Branch** | `development` |
| **Tipo** | refactor |

## Resumo
A direção "Booster lacrado" foi aplicada em todas as telas, com uma biblioteca única de componentes.

## Arquivos

| Status | Arquivo | Descrição |
|---|---|---|
| ➕ Novo | `src/components/ui/`, `src/hooks/useToast.ts` | Componentes, classes e aviso compartilhados |
| ➕ Novo | `src/components/TransactionList.tsx` | Lista usada no Dashboard e no Financeiro |
| ➕ Novo | `src/pages/Finance/CategoryBreakdown.tsx` | Gráfico de barras por categoria |
| ➕ Novo | `src/pages/Tournaments/{PairingCard,StandingsTable}.tsx`, `labels.ts` | Partes da tela de torneio |
| ➕ Novo | `public/void-logo.png` | Logo servido localmente (antes vinha de outro site) |
| ➕ Novo | `DESIGN.md` | Design system documentado |
| ✏️ Alterado | Todas as páginas, `AdminLayout.tsx`, `root.tsx`, `app.css` | Novo visual, estados e acessibilidade |
| ✏️ Alterado | `src/types/finance.ts`, `src/services/financeService.ts` | Tipo `NewTransaction`; filtros passaram para a tela |
| ✏️ Alterado | `src/services/authService.ts` | Cargo padrão "Gerente" (antes "Store Manager") |
| ✏️ Alterado | `src/services/stockService.ts` | `registerSale` valida todos os itens antes de baixar o estoque |
| ✏️ Alterado | `GEMINI.md` | Regra de consistência aponta para `DESIGN.md` |

## Correções e mudanças de comportamento
- Financeiro: o gráfico usava `categoryId`, que o tipo da API não tem; agora usa `category` e separa entradas de saídas.
- Financeiro: a data final do filtro inclui o dia inteiro, e o resumo acompanha o período.
- Financeiro: a aba Categorias virou a página `/finance/categories`, que duplicava o mesmo formulário.
- Estoque: "Vender" cabe no celular, e a venda em curso fica visível no rodapé.
- Torneios: tocar no jogador registra a vitória; finalizar pede confirmação; falhas aparecem na tela.
- Removidos por não funcionarem: sino de notificações e "Lembrar" do login.

## Mock / Backend
- Estoque continua em `localStorage`. As demais telas usam `VITE_API_URL`.

## Validação
- `eslint`, `tsc` e build: sem erros.
- 25 verificações no navegador contra uma API falsa em memória. O backend real não foi testado.
- Sem rolagem horizontal da página em 360, 768 e 1024 px.

## Pendências
- `json-server` não atende `/transaction` nem `/user` (o `db.json` usa `transactions` e `categories`).
- Eliminação simples: depois da final, "Gerar próxima rodada" cria uma folga para o campeão em vez de encerrar, e um empate elimina os dois jogadores.
