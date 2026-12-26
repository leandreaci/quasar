import { useEffect, useState } from 'react';
import { taskService } from '../../services/taskService';
import { userService } from '../../services/userService';
import type { Task, TaskStatus } from '../../types/task';
import type { SystemUser } from '../../types/user';
import { localDay } from '../../utils/format';
import { useTasks } from '../../hooks/useTasks';
import { useToast } from '../../hooks/useToast';
import { Icon, ListSkeleton, LoadError, PageHeader, Toast } from '../../components/ui';
import { buttonClass } from '../../components/ui/styles';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';

const COLUMNS: { status: TaskStatus; title: string; empty: string }[] = [
  { status: 'todo', title: 'A fazer', empty: 'Nada pendente.' },
  { status: 'doing', title: 'Fazendo', empty: 'Nenhuma tarefa em andamento.' },
  { status: 'done', title: 'Feito', empty: 'Nada concluído ainda.' },
];

/** Atrasadas primeiro, depois as de hoje e de rotina, as futuras e as sem data. */
const urgency = (t: Task) => (t.daily ? localDay() : t.dueDate || '9999-12-31');
const byUrgency = (a: Task, b: Task) => urgency(a).localeCompare(urgency(b)) || a.createdAt.localeCompare(b.createdAt);

export default function TasksPage() {
  const { tasks, status, reload, moveTask } = useTasks();
  const { toast, showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overColumn, setOverColumn] = useState<TaskStatus | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [usersStatus, setUsersStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [usersKey, setUsersKey] = useState(0);

  useEffect(() => {
    let active = true;
    userService.getUsers()
      .then((data) => {
        if (!active) return;
        setUsers([...data].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')));
        setUsersStatus('ready');
      })
      .catch((e) => {
        console.error('Error fetching users:', e);
        if (active) setUsersStatus('error');
      });
    return () => { active = false; };
  }, [usersKey]);

  const assigneeName = (task: Task) => {
    if (!task.assigneeId) return 'Sem responsável';
    if (usersStatus !== 'ready') return usersStatus === 'loading' ? 'Carregando…' : 'Responsável indisponível';
    return users.find((u) => String(u.id) === task.assigneeId)?.name ?? 'Usuário excluído';
  };

  const openModal = (task: Task | null) => {
    setEditing(task);
    setModalOpen(true);
  };

  const move = async (task: Task, to: TaskStatus) => {
    if (task.status === to) return;
    setAnnouncement(`${task.title}: ${COLUMNS.find((c) => c.status === to)!.title}`);
    try {
      await moveTask(task.id, to);
    } catch (e) {
      console.error('Error moving task:', e);
      showToast('Não foi possível mover a tarefa.', 'error');
    }
  };

  const remove = async (action: () => Promise<void>, success: string) => {
    try {
      await action();
      showToast(success);
    } catch (e) {
      console.error('Error deleting task:', e);
      showToast('Não foi possível excluir. Tente de novo.', 'error');
    }
  };

  const endDrag = () => {
    setDraggingId(null);
    setOverColumn(null);
  };

  const drop = (to: TaskStatus) => {
    const task = tasks.find((t) => t.id === draggingId);
    endDrag();
    if (task) move(task, to);
  };

  const clearable = tasks.filter((t) => t.status === 'done' && !t.daily).length;

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <Toast toast={toast} />
      <p aria-live="polite" className="sr-only">{announcement}</p>
      <TaskModal
        open={modalOpen}
        task={editing}
        users={users}
        usersStatus={usersStatus}
        onRetryUsers={() => { setUsersStatus('loading'); setUsersKey((k) => k + 1); }}
        onClose={() => setModalOpen(false)}
        onSaved={(message) => { setModalOpen(false); showToast(message); }}
      />

      <PageHeader title="Tarefas" description="O que precisa ser feito na loja.">
        <button type="button" onClick={() => openModal(null)} className={`${buttonClass()} w-full sm:w-auto sm:self-start xl:self-auto`}><Icon name="fa-plus" />Nova tarefa</button>
      </PageHeader>

      {status === 'loading' && <ListSkeleton label="Carregando tarefas" />}
      {status === 'error' && <LoadError message="Não foi possível carregar as tarefas." onRetry={reload} />}
      {status === 'ready' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
          {COLUMNS.map((column) => {
            const cards = tasks.filter((t) => t.status === column.status).sort(byUrgency);
            const isDone = column.status === 'done';
            return (
              <section
                key={column.status}
                aria-label={column.title}
                onDragOver={(e) => {
                  if (!draggingId) return;
                  e.preventDefault();
                  setOverColumn(column.status);
                }}
                onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOverColumn(null); }}
                onDrop={(e) => { e.preventDefault(); drop(column.status); }}
                className={`min-w-0 bg-surface rounded-2xl p-3 lg:min-h-64 ${overColumn === column.status ? 'outline-2 outline-void-soft' : ''}`}
              >
                <div className="flex items-center gap-2 min-h-10 px-1 mb-2">
                  <h2 className="font-bold">{column.title}</h2>
                  <span className="text-sm text-muted">{cards.length}</span>
                  {isDone && clearable > 0 && !confirmClear && (
                    <button type="button" onClick={() => setConfirmClear(true)} className={`${buttonClass('quiet', 'sm')} ml-auto -mr-1`}>Limpar feitas</button>
                  )}
                </div>
                {isDone && confirmClear && clearable > 0 && (
                  <div className="mb-3 px-1 space-y-2">
                    <p className="text-sm text-muted">{clearable === 1 ? 'Excluir 1 tarefa feita?' : `Excluir ${clearable} tarefas feitas?`} As de todo dia continuam.</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => { setConfirmClear(false); remove(taskService.clearDone, 'Tarefas feitas excluídas.'); }} className={buttonClass('danger', 'sm')}>Excluir feitas</button>
                      <button type="button" autoFocus onClick={() => setConfirmClear(false)} className={buttonClass('secondary', 'sm')}>Manter</button>
                    </div>
                  </div>
                )}
                {cards.length === 0 ? (
                  <p className="px-1 py-6 text-sm text-center text-muted">{column.empty}</p>
                ) : (
                  <ul className="space-y-2">
                    {cards.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        assignee={assigneeName(task)}
                        dragging={draggingId === task.id}
                        onDragStart={() => setDraggingId(task.id)}
                        onDragEnd={endDrag}
                        onMove={(to) => move(task, to)}
                        onEdit={() => openModal(task)}
                        onDelete={() => remove(() => taskService.deleteTask(task.id), 'Tarefa excluída.')}
                      />
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
