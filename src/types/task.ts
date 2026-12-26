export type TaskStatus = 'todo' | 'doing' | 'done';

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  /** Tarefa de rotina: volta para "A fazer" no dia seguinte à conclusão. */
  daily: boolean;
  /** Dia do lembrete, em AAAA-MM-DD. Vazio quando não há data ou é diária. */
  dueDate: string;
  /** Id do usuário responsável. Ausente só em tarefas criadas antes deste campo. */
  assigneeId?: string;
  createdAt: string;
  /** Dia da conclusão, em AAAA-MM-DD. */
  completedOn?: string;
}

export type TaskInput = Pick<Task, 'title' | 'daily' | 'dueDate' | 'assigneeId'>;
