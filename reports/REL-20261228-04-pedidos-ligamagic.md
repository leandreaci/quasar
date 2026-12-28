# REL-20261228-04 — Pedidos da LigaMagic no caixa

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261228-04` |
| **Data** | 2026-12-28 |
| **Projeto** | Backend (Laravel). O front não muda. |
| **Tipo** | feat |

## Resumo
O comando `imap:import-orders` lê os e-mails "Pagamento Aprovado - Pedido" e lança cada pedido como entrada, a cada 10 minutos.

## Regras
- O número do pedido é único em `orders`: não entra duas vezes.
- Só entra se o texto disser que o pagamento foi APROVADO.
- Categoria "Vendas LigaMagic", criada no primeiro lançamento.
- Um lançamento manual só é vinculado se tiver o mesmo valor, até 3 dias de diferença e citar "liga" ou o número. Se citar outro número, não é vinculado.
- O nome do comprador não é gravado.
- Saques e pedidos usam a mesma base (`EmailImporter` e `ImportEmails`).

## Publicação
Rodar a migration `create_orders_table`. `MAIL_ORDER_FROM` só é necessário se o remetente for diferente do dos saques.

## Pendências
- Cancelamentos e estornos não são importados.
- O valor lançado é o do pagamento. Se a LigaSegura descontar taxas, elas não aparecem no caixa.
- Testar com um e-mail real.
