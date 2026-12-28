# REL-20261228-01 — Saques da LigaSegura no caixa

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261228-01` |
| **Data** | 2026-12-28 |
| **Projeto** | Backend (Laravel). O front não muda. |
| **Tipo** | feat |

## Resumo
O comando `imap:import-withdrawals` lê por IMAP os e-mails "Saque realizado" e lança cada saque como entrada no caixa, a cada 10 minutos.

## Regras de negócio
- Só saques. E-mails de pedido são ignorados: o dinheiro deles chega no saque.
- O número da transação é único em `withdrawals`: o mesmo saque nunca entra duas vezes.
- Saque já lançado à mão é vinculado, sem novo lançamento: mesmo valor, até 3 dias de diferença e descrição com "saque", "liga" ou o número.
- Só aceita o remetente de `MAIL_WITHDRAWAL_FROM` e recusa e-mail reprovado no DMARC.
- A caixa é aberta como somente leitura.
- Categoria: "Saque LigaSegura", criada no primeiro lançamento.
- E-mail em formato não reconhecido não é lançado; vai para o log e o comando termina com erro.

## Configuração
`MAIL_IMAP_HOST`, `MAIL_IMAP_PORT`, `MAIL_IMAP_USERNAME`, `MAIL_IMAP_PASSWORD`, `MAIL_IMAP_MAILBOX`, `MAIL_WITHDRAWAL_FROM`, `MAIL_IMPORT_DAYS`.

## Publicação
1. `php artisan migrate`
2. Preencher as variáveis no servidor e ativar o agendador (scheduler).
3. `php artisan imap:import-withdrawals --dry-run` para conferir.

## Validação
38 testes no backend; importação, senha errada, certificado inválido e 4 execuções simultâneas contra servidor de e-mail e MySQL temporários.

## Pendências
- Testar com um e-mail real da LigaSegura.
