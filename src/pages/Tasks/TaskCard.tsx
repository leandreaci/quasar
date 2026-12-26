import { useState } from 'react';
import type { Task, TaskStatus } from '../../types/task';
import { localDay } from '../../utils/format';
import { Icon } from '../../components/ui';
import { buttonClass, iconButtonClass } from '../../components/ui/styles';

/** Os botões cobrem o que o arrastar faz: funcionam no toque e no teclado. */
const ACTIONS: Record<TaskStatus, { label: string; to: TaskStatus }[]> = {
  todo: [{ label: 'Começar', to: 'doing' }, { label: 'Concluir', to: 'done' }],
  doing: [{ label: 'Voltar', to: 'todo' }, { label: 'Concluir', to: 'done' }],
  done: [{ label: 'Reabrir', to: 'todo' }],
};

function dueInfo(task: Task) {
  if (task.daily) return { icon: 'fa-rotate', text: 'Todo dia', alert: false };
  if (!task.dueDate) return null;
  const today = localDay();
  const date = new Date(`${task.dueDate}T00:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  if (task.status !== 'done' && task.dueDate < today) return { icon: 'fa-circle-exclamation', text: `Atrasada, era ${date}`, alert: true };
  if (task.dueDate === today) return { icon: 'fa-bell', text: 'Hoje', alert: task.status !== 'done' };
  return { icon: 'fa-calendar', text: date, alert: false };
}

interface TaskCardProps {
  task: Task;
  assignee: string;
  dragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onMove: (to: TaskStatus) => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function TaskCard({ task, assignee, dragging, onDragStart, onDragEnd, onMove, onEdit, onDelete }: TaskCardProps) {
  const [confirming, setConfirming] = useState(false);
  const due = dueInfo(task);
  const done = task.status === 'done';

  return (
    <li
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', task.title);
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      className={`bg-raised rounded-xl p-3 cursor-grab active:cursor-grabbing transition-opacity ${dragging ? 'opacity-40' : ''}`}
    >
      <p className={`px-1 font-semibold break-words ${done ? 'text-muted line-through' : ''}`}>{task.title}</p>
      <div className="px-1 mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <p className="min-w-0 flex items-center gap-1.5">
          <Icon name="fa-user" /><span className="sr-only">Responsável: </span><span className="min-w-0 break-words">{assignee}</span>
        </p>
        {due && (
          <p className={`flex items-center gap-1.5 ${due.alert ? 'text-rare font-semibold' : ''}`}>
            <Icon name={due.icon} />{due.text}
          </p>
        )}
      </div>
      {confirming ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" onClick={onDelete} className={buttonClass('danger', 'sm')}>Excluir tarefa</button>
          <button type="button" autoFocus onClick={() => setConfirming(false)} className={buttonClass('secondary', 'sm')}>Manter</button>
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap items-center">
          {ACTIONS[task.status].map((action) => (
            <button
              key={action.to}
              type="button"
              onClick={() => onMove(action.to)}
              aria-label={`${action.label}: ${task.title}`}
              className="h-10 px-2 rounded-lg text-sm font-semibold text-void-soft hover:bg-line transition-colors cursor-pointer"
            >
              {action.label}
            </button>
          ))}
          <div className="ml-auto flex">
            <button type="button" onClick={onEdit} aria-label={`Editar ${task.title}`} title="Editar" className={`${iconButtonClass} hover:bg-line!`}><Icon name="fa-pen" className="text-sm" /></button>
            <button type="button" onClick={() => setConfirming(true)} aria-label={`Excluir ${task.title}`} title="Excluir" className={`${iconButtonClass} hover:bg-line! hover:text-rose-300!`}><Icon name="fa-trash" className="text-sm" /></button>
          </div>
        </div>
      )}
    </li>
  );
}
