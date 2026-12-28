# REL-20261228-02 — Proteção do banco remoto e scripts do Composer

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261228-02` |
| **Data** | 2026-12-28 |
| **Projeto** | Backend (Laravel). O front não muda. |
| **Tipo** | feat |

## Resumo
O Laravel passa a proteger qualquer banco que não seja local, mesmo com `APP_ENV=local`.

## Regras
- `migrate:fresh`, `migrate:refresh`, `migrate:reset`, `migrate:rollback` e `db:wipe`: bloqueados em banco remoto, mesmo com `--force`.
- `migrate` e `db:seed`: mostram o banco e pedem confirmação. Com `--force`, seguem.
- Um túnel para a produção em `127.0.0.1` conta como local.

## Scripts do Composer
- Novos: `lint`, `lint:check`, `db:up`, `db:down`.
- `setup` não roda mais as migrations nem troca a chave de um `.env` existente.

## Validação
47 testes no backend. Confirmação e recusa conferidas no terminal com um endereço inexistente. Nenhum comando destrutivo foi executado: os testes conferem se o bloqueio está ligado.
