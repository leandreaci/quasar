import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { taskService } from '../../services/taskService';
import type { Task } from '../../types/task';
import { localDay } from '../../utils/format';
import { Field, FieldError } from '../../components/ui';
import Modal from '../../components/ui/Modal';
import { buttonClass, inputClass } from '../../components/ui/styles';

const WHEN = [
  { value: 'none', label: 'Sem data' },
  { value: 'daily', label: 'Todo dia' },
  { value: 'date', label: 'Em um dia' },
] as const;

type When = (typeof WHEN)[number]['value'];

const schema = yup.object({
  title: yup.string().trim().required('Escreva a tarefa').max(120, 'Use até 120 caracteres'),
  when: yup.string<When>().oneOf(['none', 'daily', 'date']).required(),
  dueDate: yup.string().default('').when('when', { is: 'date', then: (s) => s.required('Escolha o dia') }),
}).required();

interface TaskModalProps {
  open: boolean;
  task: Task | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export default function TaskModal({ open, task, onClose, onSaved }: TaskModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={task ? 'Editar tarefa' : 'Nova tarefa'} keepOnOutsideClick>
      <TaskForm task={task} onClose={onClose} onSaved={onSaved} />
    </Modal>
  );
}

function TaskForm({ task, onClose, onSaved }: Omit<TaskModalProps, 'open'>) {
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const { register, handleSubmit, control, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      title: task?.title ?? '',
      when: (task?.daily ? 'daily' : task?.dueDate ? 'date' : 'none') as When,
      dueDate: task?.dueDate || localDay(),
    },
  });
  const when = useWatch({ name: 'when', control });

  const onSubmit = async (form: yup.InferType<typeof schema>) => {
    const data = { title: form.title, daily: form.when === 'daily', dueDate: form.when === 'date' ? form.dueDate : '' };
    setSaving(true);
    setSaveError(false);
    try {
      if (task) await taskService.updateTask(task.id, data);
      else await taskService.createTask(data);
      onSaved(task ? 'Alterações salvas.' : 'Tarefa criada.');
    } catch (e) {
      console.error('Error saving task:', e);
      setSaveError(true);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <Field label="Tarefa" error={errors.title?.message}>
        <input type="text" data-autofocus autoComplete="off" placeholder="Ex.: Cadastrar cartas novas" {...register('title')} aria-invalid={!!errors.title} className={inputClass(!!errors.title)} />
      </Field>
      <fieldset>
        <legend className="text-sm font-semibold text-muted mb-1.5">Quando</legend>
        <div className="grid grid-cols-3 h-11 rounded-xl bg-ink border border-line">
          {WHEN.map((o) => (
            <label key={o.value} className={`rounded-[11px] flex items-center justify-center text-sm font-semibold cursor-pointer transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-void-soft ${when === o.value ? 'bg-void text-white' : 'text-muted hover:text-fg'}`}>
              <input type="radio" value={o.value} {...register('when')} className="sr-only" />
              {o.label}
            </label>
          ))}
        </div>
        {when === 'daily' && <p className="mt-2 text-sm text-muted">Depois de concluída, volta para “A fazer” no dia seguinte.</p>}
      </fieldset>
      {when === 'date' && (
        <Field label="Dia" error={errors.dueDate?.message}>
          <input type="date" {...register('dueDate')} aria-invalid={!!errors.dueDate} className={inputClass(!!errors.dueDate)} />
        </Field>
      )}
      <div className="space-y-2">
        {saveError && <FieldError message="Não foi possível salvar. Seus dados continuam aqui; tente de novo." />}
        <button type="submit" disabled={saving} className={buttonClass('primary', 'lg')}>{saving ? 'Salvando…' : task ? 'Salvar alterações' : 'Criar tarefa'}</button>
        <button type="button" onClick={onClose} disabled={saving} className={`${buttonClass('quiet')} w-full`}>Cancelar</button>
      </div>
    </form>
  );
}
