# REL-20261226-09 — Estoque, clientes, crédito, comandas e tarefas na API

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261226-09` |
| **Data** | 2026-12-26 |
| **Branch** | `development` |
| **Tipo** | feat |

## Resumo
Os serviços que salvavam no navegador (localStorage) passaram a usar a API Laravel. Os dados são os mesmos em todos os aparelhos. Substitui a seção "Mock / Backend" dos relatórios 01 (estoque), 05, 06, 07 e 08.

## Arquivos

| Status | Arquivo | Descrição |
|---|---|---|
| ✏️ Alterado | `src/services/{stock,customer,credit,tab,task}Service.ts` | Chamadas à API no lugar do mock |
| ✏️ Alterado | `src/services/api.ts` | `apiMessage` e `getAllPages` |
| ✏️ Alterado | `src/services/{finance,user}Service.ts` | Leem todas as páginas; datas no fuso da loja |
| ✏️ Alterado | `src/hooks/useTasks.ts` | Atualiza a cada minuto |
| ✏️ Alterado | Páginas de Estoque, Clientes, Comandas e Tarefas | Mensagens da API e saldo em `Customer.credit` |

## Endpoints (todos com `auth:sanctum`)

| Recurso | Rotas |
|---|---|
| Estoque | `GET/POST /stock`, `PUT/DELETE /stock/{id}`, `POST /stock/{id}/movement`, `POST /stock/sale` |
| Clientes | `GET/POST /customer`, `PUT/DELETE /customer/{id}`, `GET/POST /customer/{id}/credit` |
| Comandas | `GET/POST /tab`, `DELETE /tab/{id}`, `POST /tab/{id}/item`, `POST /tab/{id}/close` |
| Tarefas | `GET/POST /task`, `PUT/DELETE /task/{id}`, `PUT /task/{id}/status`, `DELETE /task/done` |

## Regras de negócio
- Venda e fechamento de comanda mudam estoque, crédito e caixa juntos, ou nada muda.
- Recusas de regra voltam com status 409 e a mensagem pronta para a tela.
- Ao fechar, a tela envia o valor em dinheiro mostrado; se a conta mudou em outro aparelho, a API recusa.
- Itens e clientes excluídos somem das telas, mas ficam no banco para o histórico.
- `GET /tab` traz todas as abertas e as 200 fechadas mais recentes.
- Entradas da conveniência vão para a categoria com "conveni" ou "consum" no nome; sem ela, "Outros".

## Publicação
1. Publicar o backend e rodar `php artisan migrate` (5 migrations, só criam tabelas novas).
2. Depois, publicar o front. Antes disso, essas telas dão erro.

## Validação
- Backend: 22 testes (Pest, SQLite em memória), migrations e concorrência em MySQL 8.4 temporário.
- Front: `eslint`, `tsc` e build sem erros; fluxos no navegador contra o Laravel real em banco temporário.

## Pendências
- Os dados antigos continuam no localStorage de cada navegador e não foram importados.
- Torneios ainda não têm endpoints equivalentes na API.
