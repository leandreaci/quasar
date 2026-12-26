import api from './api';
import type { Task, TaskInput, TaskStatus } from '../types/task';
import { localDay } from '../utils/format';

const ENDPOINT = '/task';
export const TASKS_CHANGED = 'quasar:tasks-changed';

type ApiTask = Omit<Task, 'id' | 'assigneeId' | 'completedOn'> & { id: number; assigneeId: number | null; completedOn: string | null };

/** Rotina concluída em outro dia volta para "A fazer". */
const renewDaily = (task: Task): Task =>
  task.daily && task.status === 'done' && task.completedOn !== localDay()
    ? { ...task, status: 'todo', completedOn: undefined }
    : task;

const toTask = (data: ApiTask): Task => renewDaily({
  ...data,
  id: String(data.id),
  assigneeId: data.assigneeId === null ? undefined : String(data.assigneeId),
  completedOn: data.completedOn ?? undefined,
});

/** Avisa o quadro e o contador do menu. */
const changed = () => window.dispatchEvent(new Event(TASKS_CHANGED));

export const taskService = {
  async getTasks(): Promise<Task[]> {
    const response = await api.get<{ data: ApiTask[] }>(ENDPOINT);
    return response.data.data.map(toTask);
  },

  async createTask(data: TaskInput): Promise<void> {
    await api.post(ENDPOINT, data);
    changed();
  },

  async updateTask(id: string, data: TaskInput): Promise<void> {
    await api.put(`${ENDPOINT}/${id}`, data);
    changed();
  },

  async moveTask(id: string, status: TaskStatus): Promise<void> {
    await api.put(`${ENDPOINT}/${id}/status`, { status, completedOn: status === 'done' ? localDay() : null });
    changed();
  },

  async deleteTask(id: string): Promise<void> {
    await api.delete(`${ENDPOINT}/${id}`);
    changed();
  },

  /** Remove as concluídas, menos as de rotina, que voltam amanhã. */
  async clearDone(): Promise<void> {
    await api.delete(`${ENDPOINT}/done`);
    changed();
  },
};
