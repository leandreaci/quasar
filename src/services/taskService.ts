import type { Task, TaskInput, TaskStatus } from '../types/task';
import { localDay } from '../utils/format';

/**
 * MOCK de tarefas: os dados ficam no localStorage deste navegador.
 * Quando a API tiver o endpoint, troque o corpo dos métodos por chamadas
 * `api.get/post/put/delete` com as mesmas assinaturas, como em userService.
 */
export const TASKS_STORAGE_KEY = 'quasar_mock_tasks';
export const TASKS_CHANGED = 'quasar:tasks-changed';
const MOCK_DELAY = 200;

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, MOCK_DELAY));

/** Rotina concluída em outro dia volta para "A fazer". */
const renewDaily = (task: Task): Task =>
  task.daily && task.status === 'done' && task.completedOn !== localDay()
    ? { ...task, status: 'todo', completedOn: undefined }
    : task;

// Dados corrompidos geram erro em vez de lista vazia, para que salvar não apague o que existe.
const read = (): Task[] => (JSON.parse(localStorage.getItem(TASKS_STORAGE_KEY) ?? '[]') as Task[]).map(renewDaily);

const write = (tasks: Task[]) => {
  localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  window.dispatchEvent(new Event(TASKS_CHANGED));
};

const patch = (id: string, changes: Partial<Task>) => {
  const tasks = read();
  if (!tasks.some((t) => t.id === id)) throw new Error('Tarefa não encontrada');
  write(tasks.map((t) => (t.id === id ? { ...t, ...changes } : t)));
};

export const taskService = {
  async getTasks(): Promise<Task[]> {
    await wait();
    return read();
  },

  async createTask(data: TaskInput): Promise<void> {
    await wait();
    write([...read(), { ...data, id: crypto.randomUUID(), status: 'todo', createdAt: new Date().toISOString() }]);
  },

  async updateTask(id: string, data: TaskInput): Promise<void> {
    await wait();
    patch(id, data);
  },

  async moveTask(id: string, status: TaskStatus): Promise<void> {
    await wait();
    patch(id, { status, completedOn: status === 'done' ? localDay() : undefined });
  },

  async deleteTask(id: string): Promise<void> {
    await wait();
    write(read().filter((t) => t.id !== id));
  },

  /** Remove as concluídas, menos as de rotina, que voltam amanhã. */
  async clearDone(): Promise<void> {
    await wait();
    write(read().filter((t) => t.status !== 'done' || t.daily));
  },
};
