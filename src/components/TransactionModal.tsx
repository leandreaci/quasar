import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { useForm, useWatch, type Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { financeService } from '../services/financeService';
import type { Category, TransactionType } from '../types/finance';
import { formatCurrencyInput, parseCurrencyString } from '../utils/format';
import { transactionSchema } from '../schemas/transactionSchema';
import { Field, FieldError, Icon, LoadError } from './ui';
import Modal from './ui/Modal';
import { buttonClass, inputClass, linkClass } from './ui/styles';

interface TransactionFormData {
  description: string;
  amount: string;
  type: TransactionType;
  categoryId: string;
}

const TYPES = [
  { value: 'income', label: 'Entrada', icon: 'fa-arrow-down', selected: 'bg-emerald-500/15 text-emerald-300' },
  { value: 'expense', label: 'Saída', icon: 'fa-arrow-up', selected: 'bg-rose-500/15 text-rose-300' },
] as const;

const focusRing = 'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-void-soft';

interface TransactionModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (type: TransactionType) => void;
}

export default function TransactionModal({ open, onClose, onSaved }: TransactionModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Nova transação" size="lg" keepOnOutsideClick>
      <TransactionForm onClose={onClose} onSaved={onSaved} />
    </Modal>
  );
}

function TransactionForm({ onClose, onSaved }: Omit<TransactionModalProps, 'open'>) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const { register, handleSubmit, control, formState: { errors } } = useForm<TransactionFormData>({
    resolver: yupResolver(transactionSchema) as unknown as Resolver<TransactionFormData>,
    defaultValues: { description: '', amount: '', type: 'income', categoryId: '' },
  });
  const selectedType = useWatch({ name: 'type', control });
  const selectedCategoryId = useWatch({ name: 'categoryId', control });

  useEffect(() => {
    let active = true;
    financeService.getCategories()
      .then((data) => {
        if (!active) return;
        setCategories(data);
        setStatus('ready');
      })
      .catch((e) => {
        console.error('Error fetching categories:', e);
        if (active) setStatus('error');
      });
    return () => { active = false; };
  }, [reloadKey]);

  const onSubmit = async (data: TransactionFormData) => {
    setSaving(true);
    setSaveError(false);
    try {
      await financeService.addTransaction({ ...data, amount: parseCurrencyString(data.amount) });
      onSaved(data.type);
    } catch (e) {
      console.error('Error saving transaction:', e);
      setSaveError(true);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <fieldset>
          <legend className="text-sm font-semibold text-muted mb-1.5">Tipo</legend>
          <div className="grid grid-cols-2 gap-1 h-14 p-1 bg-ink rounded-xl border border-line">
            {TYPES.map((t) => (
              <label key={t.value} className={`rounded-lg text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${focusRing} ${selectedType === t.value ? t.selected : 'text-muted hover:text-fg'}`}>
                <input type="radio" value={t.value} {...register('type')} className="sr-only" />
                <Icon name={t.icon} className="text-xs" />
                {t.label}
              </label>
            ))}
          </div>
        </fieldset>

        <Field label="Valor (R$)" error={errors.amount?.message}>
          <input
            type="text"
            inputMode="numeric"
            data-autofocus
            autoComplete="off"
            placeholder="0,00"
            aria-invalid={!!errors.amount}
            {...register('amount', { onChange: (e) => { e.target.value = formatCurrencyInput(e.target.value); } })}
            className={`${inputClass(!!errors.amount)} h-14! text-2xl! font-bold!`}
          />
        </Field>
      </div>

      <Field label="Descrição" error={errors.description?.message} hint="Em vendas da Liga Magic, inclua o número do pedido.">
        <input type="text" {...register('description')} placeholder="Ex.: Venda de 4x Sheoldred, the Apocalypse" aria-invalid={!!errors.description} className={inputClass(!!errors.description)} />
      </Field>

      <fieldset>
        <legend className="text-sm font-semibold text-muted mb-1.5">Categoria</legend>
        {status === 'loading' && <p role="status" className="py-4 text-sm text-muted">Carregando categorias…</p>}
        {status === 'error' && <LoadError message="Não foi possível carregar as categorias." onRetry={() => { setStatus('loading'); setReloadKey((k) => k + 1); }} />}
        {status === 'ready' && categories.length === 0 && (
          <p className="py-4 text-sm text-muted">Nenhuma categoria ainda. <Link to="/finance/categories" className={linkClass}>Cadastrar categoria</Link></p>
        )}
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => {
            const selected = String(selectedCategoryId) === String(c.id);
            return (
              <label key={c.id} className={`min-h-11 px-3.5 py-2 rounded-xl border flex items-center gap-2.5 text-sm font-semibold cursor-pointer transition-colors ${focusRing} ${selected ? 'border-void-soft bg-void/20 text-fg' : 'border-line text-muted hover:bg-raised hover:text-fg'}`}>
                <input type="radio" value={c.id} {...register('categoryId')} className="sr-only" />
                <span className="h-3 w-3 rounded-full shrink-0 ring-1 ring-white/20" style={{ backgroundColor: c.color }} aria-hidden="true" />
                {c.name}
              </label>
            );
          })}
        </div>
        <FieldError message={errors.categoryId?.message} />
      </fieldset>

      <div className="space-y-2">
        {saveError && <FieldError message="Não foi possível lançar. Seus dados continuam aqui; tente de novo." />}
        <button type="submit" disabled={saving} className={buttonClass('primary', 'lg')}>
          {saving ? 'Lançando…' : selectedType === 'income' ? 'Lançar entrada' : 'Lançar saída'}
        </button>
        <button type="button" onClick={onClose} className={`${buttonClass('quiet')} w-full`}>Cancelar</button>
      </div>
    </form>
  );
}
