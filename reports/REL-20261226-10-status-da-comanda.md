# REL-20261226-10 — Status da comanda

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261226-10` |
| **Data** | 2026-12-26 |
| **Branch** | `development` |
| **Tipo** | feat |

## Resumo
A comanda passa por três status, guardados em inglês na tabela `tab_statuses` e traduzidos no front: `open` (Aberta), `closed` (Fechada) e `paid` (Paga). Fechar a conta e receber agora são etapas separadas.

## Arquivos

| Status | Arquivo | Descrição |
|---|---|---|
| ➕ Novo | `src/pages/Tabs/labels.ts` | Tradução dos status |
| ✏️ Alterado | `src/pages/Tabs/{TabsPage,TabModal,NewTabModal}.tsx` | Filtro por status, fechar, reabrir e receber |
| ✏️ Alterado | `src/services/tabService.ts`, `src/types/tab.ts` | `setStatus`, `payTab` e `TabStatus` |

## Regras de negócio
- Aberta: aceita itens e pode ser excluída.
- Fechada: não aceita itens; pode ser paga ou reaberta, pela lista ou pelo popup.
- Paga: definitiva. Só o pagamento muda caixa e crédito.
- Cliente cadastrado tem no máximo uma comanda sem pagar. "Nova comanda" leva para a que já existe.
- Cliente com comanda sem pagar não pode ser excluído.

## Backend
- Migration `2026_12_26_110000_create_tab_statuses_table`: cria a tabela com os três status, `tabs.status_id` e `tabs.paid_at`. Comandas já recebidas viram `paid`; as outras, `open`.
- `POST /tab/{id}/close` foi substituído por `PUT /tab/{id}/status` (`open` ou `closed`) e `POST /tab/{id}/pay`.

## Publicação
Publicar o backend com `php artisan migrate` e, em seguida, o front. Entre um e outro, o front antigo não consegue receber comandas (dá erro e nada é cobrado).

## Validação
- Backend: 23 testes; migration, reversão e concorrência em MySQL 8.4 temporário.
- Front: `eslint`, `tsc` e build sem erros; fluxos no navegador contra o Laravel real, de 320px a 1920px.
