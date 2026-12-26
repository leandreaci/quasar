---
version: 1
slug: "src-components-adminlayout-tsx"
primary_target: "src/components/AdminLayout.tsx"
related_targets: ["src/pages/Stock/StockPage.tsx"]
---

## Scope
Redesign of the whole Quasar admin shell and every module (Dashboard, Financeiro, Categorias, Nova transação, Estoque Conveniência, Torneios, Usuários, Login). Mode: operate.

## Audience and job
Dono e funcionários no balcão. A tarefa mais frequente é registrar a venda da conveniência e lançar no caixa.

## Constraints
Tema escuro (pinned pelo usuário) e roxo Void (brand). Font Awesome, a estrutura e o resto do layout podem mudar. Não pode parecer um painel SaaS genérico só escurecido.

## Direction contract
- **THESIS:** O Quasar é tratado como um booster recém-aberto. A raridade mostra o que vale mais, e isso substitui o painel escuro genérico de cards cinza iguais.
- **OWN-WORLD:** Fundo laminado fosco violeta-negro (#14111b), superfícies #1d1926, linhas #2b2637, texto #ece8f4/#a69fb8. O roxo Void (#7c3aed/#5b21b6) aparece só no que é clicável e na navegação ativa. Escala de raridade como sistema de estado: mítica #e8613c, rara #d4a72c, incomum #b8c2cc, comum #4b4558, sempre em gemas losango. Número de coleção (001/007) em algarismos tabulares. Selo serrilhado no topo do painel de ação principal. Tipografia Figtree, algarismos tabulares em todo número.
- **STORY:** O funcionário encontra o item, soma a venda no painel lacrado e lança no caixa. Ele lê a margem pela gema e o estoque baixo pela linha âmbar, sem precisar de legenda depois da primeira vez.
- **FIRST VIEWPORT:** Menu lateral fosco com o item ativo em roxo e contagens. Título e três números de resumo em linha (sem cards). A tabela tem coluna de Nº de coleção e gema de margem. À direita, o painel "Nova venda" com borda serrilhada e o botão "Lançar no caixa".
- **FORM:** Candidato 5 da lista própria, re-roll 1 (booster lacrado). seed:0b2667a33dce28bf
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
