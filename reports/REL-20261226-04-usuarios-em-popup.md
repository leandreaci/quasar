# REL-20261226-04 — Cadastro de usuários em popup

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261226-04` |
| **Data** | 2026-12-26 |
| **Branch** | `development` |
| **Tipo** | refactor |

## Resumo
Cadastrar e editar usuários agora abrem em popup, e a lista ocupa a tela toda.

## Arquivos

| Status | Arquivo | Descrição |
|---|---|---|
| ✏️ Alterado | `src/pages/Users/UsersPage.tsx` | Painel lateral removido; formulário no `Modal` |
| ✏️ Alterado | `DESIGN.md` | Regra do popup inclui Usuários |

## Regras de negócio
- Sem alterações.

## Mock / Backend
- Sem alterações. Testado contra uma API falsa em memória.

## Validação
- `eslint`, `tsc` e build: sem erros.
- Fluxos de cadastro, edição e exclusão no navegador, de 320px a 1920px.

## Pendências
- Categorias e Torneios ainda têm o formulário ao lado da lista.
