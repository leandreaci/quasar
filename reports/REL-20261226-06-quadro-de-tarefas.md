# REL-20261226-06 — Quadro de tarefas

| Campo | Valor |
|---|---|
| **Release ID** | `REL-20261226-06` |
| **Data** | 2026-12-26 |
| **Branch** | `development` |
| **Tipo** | feat |

## Resumo
Novo quadro de tarefas (kanban) na rota `/tarefas`, com as colunas A fazer, Fazendo e Feito e contador no menu.

## Arquivos

| Status | Arquivo | Descrição |
|---|---|---|
| ➕ Novo | `src/pages/Tasks/TasksPage.tsx`, `TaskCard.tsx`, `TaskModal.tsx` | Quadro, cartão e popup |
| ➕ Novo | `src/hooks/useTasks.ts` | Tarefas atualizadas entre telas, abas e na virada do dia |
| ➕ Novo | `src/services/taskService.ts` | Serviço mock |
| ➕ Novo | `src/types/task.ts` | Tipos |
| ✏️ Alterado | `src/utils/format.ts` | `localDay` |
| ✏️ Alterado | `src/routes.ts`, `src/components/AdminLayout.tsx` | Rota, link e contador no menu |
| ✏️ Alterado | `DESIGN.md` | Componente Quadro |

## Regras de negócio
- Uma tarefa pode ser sem data, de todo dia ou de um dia específico.
- Tarefa de todo dia concluída volta para "A fazer" no dia seguinte.
- Ordem na coluna: atrasadas, de hoje e diárias, futuras, sem data.
- O contador do menu soma as não concluídas de hoje, atrasadas, diárias e sem data. Futuras não contam.
- "Limpar feitas" exclui as concluídas, menos as de todo dia.

## Mock / Backend
- Chave no localStorage: `quasar_mock_tasks`. Os dados ficam só no navegador em que foram criados.
- **Migração:** trocar o corpo dos métodos do `taskService` por chamadas à API. As assinaturas não mudam.

## Validação
- `eslint`, `tsc` e build: sem erros.
- Fluxos no navegador, incluindo arrastar e soltar e a virada do dia simulada, de 320px a 1920px.

## Pendências
- Endpoint de tarefas no backend.
- Não há notificação fora do sistema nem responsável por tarefa.
