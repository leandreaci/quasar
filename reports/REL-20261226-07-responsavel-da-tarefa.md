# REL-20261226-07 — Responsável da tarefa

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261226-07` |
| **Data** | 2026-12-26 |
| **Branch** | `development` |
| **Tipo** | feat |

## Resumo
Cada tarefa tem um responsável, escolhido entre os usuários cadastrados.

## Arquivos

| Status | Arquivo | Descrição |
|---|---|---|
| ✏️ Alterado | `src/types/task.ts` | Campo `assigneeId` |
| ✏️ Alterado | `src/pages/Tasks/TaskModal.tsx` | Seleção de responsável |
| ✏️ Alterado | `src/pages/Tasks/TaskCard.tsx` | Nome do responsável no cartão |
| ✏️ Alterado | `src/pages/Tasks/TasksPage.tsx` | Carrega os usuários |

## Regras de negócio
- Responsável é obrigatório ao criar ou editar.
- Em tarefa nova, vem preenchido com o usuário logado (pelo e-mail).
- Tarefas antigas mostram "Sem responsável"; se o usuário foi excluído, "Usuário excluído".

## Mock / Backend
- Os usuários vêm da API (`/user`). As tarefas continuam em localStorage e guardam só o id do usuário.

## Validação
- `eslint`, `tsc` e build: sem erros.
- Fluxos no navegador contra uma API falsa, incluindo falha ao carregar usuários.

## Pendências
- Endpoint de tarefas no backend.
