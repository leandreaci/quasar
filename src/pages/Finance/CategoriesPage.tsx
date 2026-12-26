import { useState, useEffect, useRef } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { financeService } from '../../services/financeService';
import type { Category } from '../../types/finance';
import { categorySchema } from '../../schemas/categorySchema';
import { useToast } from '../../hooks/useToast';
import { EmptyState, Field, FieldError, Icon, ListSkeleton, LoadError, PageHeader, PanelHeading, SealedPanel, Toast } from '../../components/ui';
import { buttonClass, iconButtonClass, inputClass } from '../../components/ui/styles';

interface CategoryFormData {
  name: string;
  color: string;
}

const PRESET_COLORS = [
  { value: '#9333ea', name: 'Roxo' },
  { value: '#2563eb', name: 'Azul' },
  { value: '#059669', name: 'Verde' },
  { value: '#e11d48', name: 'Vermelho' },
  { value: '#d97706', name: 'Âmbar' },
  { value: '#4f46e5', name: 'Índigo' },
  { value: '#db2777', name: 'Rosa' },
  { value: '#0d9488', name: 'Turquesa' },
  { value: '#4b5563', name: 'Cinza' },
];

const EMPTY_FORM: CategoryFormData = { name: '', color: PRESET_COLORS[0].value };

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const panelRef = useRef<HTMLElement>(null);
  const { toast, showToast } = useToast();

  const { register, handleSubmit, setValue, setFocus, control, reset, formState: { errors } } = useForm<CategoryFormData>({
    resolver: yupResolver(categorySchema),
    defaultValues: EMPTY_FORM,
  });
  const selectedColor = useWatch({ name: 'color', control });
  const isCustomColor = !PRESET_COLORS.some((c) => c.value === selectedColor);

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

  const reload = () => setReloadKey((k) => k + 1);

  const startEdit = (category: Category) => {
    setEditing(category);
    reset({ name: category.name, color: category.color });
    panelRef.current?.scrollIntoView({ block: 'nearest' });
    setFocus('name');
  };

  const closeEdit = () => {
    setEditing(null);
    reset(EMPTY_FORM);
  };

  const onSubmit = async (data: CategoryFormData) => {
    setSaving(true);
    try {
      if (editing) {
        await financeService.updateCategory(editing.id, data);
        showToast('Alterações salvas.');
      } else {
        await financeService.addCategory(data);
        showToast('Categoria cadastrada.');
      }
      closeEdit();
      reload();
    } catch (e) {
      console.error('Error saving category:', e);
      showToast('Não foi possível salvar a categoria. Tente de novo.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const pickColor = (color: string) => setValue('color', color, { shouldValidate: true });

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <Toast toast={toast} />
      <PageHeader title="Categorias" description="Grupos usados para classificar os lançamentos do caixa." back={{ to: '/finance', label: 'Voltar ao Financeiro' }} />

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-8 items-start">
        <section aria-label="Categorias cadastradas" className="min-w-0">
          {status === 'loading' && <ListSkeleton label="Carregando categorias" />}
          {status === 'error' && <LoadError message="Não foi possível carregar as categorias." onRetry={() => { setStatus('loading'); reload(); }} />}
          {status === 'ready' && categories.length === 0 && (
            <EmptyState title="Nenhuma categoria ainda.">Cadastre a primeira para começar a classificar o caixa.</EmptyState>
          )}
          {status === 'ready' && categories.length > 0 && (
            <ul className="divide-y divide-line-soft border-y border-line">
              {categories.map((c) => (
                <li key={c.id} className={`flex items-center gap-3 py-2 px-3 ${editing?.id === c.id ? 'bg-void/10' : ''}`}>
                  <span className="h-3.5 w-3.5 rounded-full shrink-0 ring-1 ring-white/20" style={{ backgroundColor: c.color }} aria-hidden="true" />
                  <span className="flex-1 min-w-0 font-semibold break-words">{c.name}</span>
                  <button type="button" onClick={() => startEdit(c)} aria-label={`Editar ${c.name}`} title="Editar" className={iconButtonClass}>
                    <Icon name="fa-pen" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <SealedPanel ref={panelRef}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <PanelHeading title={editing ? 'Editar categoria' : 'Nova categoria'} description={editing?.name} />
            <Field label="Nome" error={errors.name?.message}>
              <input type="text" {...register('name')} placeholder="Ex.: Venda de cartas" aria-invalid={!!errors.name} className={inputClass(!!errors.name)} />
            </Field>

            <div role="group" aria-labelledby="color-label">
              <p id="color-label" className="text-sm font-semibold text-muted mb-2">Cor</p>
              <div className="grid grid-cols-5 gap-2 max-w-64">
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => pickColor(c.value)}
                    aria-label={c.name}
                    aria-pressed={selectedColor === c.value}
                    title={c.name}
                    className={`h-10 w-10 rounded-full flex items-center justify-center text-white cursor-pointer ${selectedColor === c.value ? 'ring-2 ring-fg ring-offset-2 ring-offset-surface' : ''}`}
                    style={{ backgroundColor: c.value }}
                  >
                    {selectedColor === c.value && <Icon name="fa-check" className="text-sm" />}
                  </button>
                ))}
                <label
                  title="Cor personalizada"
                  className={`relative h-10 w-10 rounded-full flex items-center justify-center cursor-pointer focus-within:outline-2 focus-within:outline-void-soft ${isCustomColor ? 'text-white ring-2 ring-fg ring-offset-2 ring-offset-surface' : 'bg-raised text-muted'}`}
                  style={isCustomColor ? { backgroundColor: selectedColor } : undefined}
                >
                  <Icon name="fa-palette" className="text-sm" />
                  <input type="color" aria-label="Cor personalizada" value={selectedColor} onChange={(e) => pickColor(e.target.value)} className="absolute inset-0 h-full w-full opacity-0 cursor-pointer" />
                </label>
              </div>
              <FieldError message={errors.color?.message} />
            </div>

            <div className="space-y-2">
              <button type="submit" disabled={saving} className={buttonClass('primary', 'lg')}>
                {saving ? 'Salvando…' : editing ? 'Salvar alterações' : 'Cadastrar categoria'}
              </button>
              {editing && <button type="button" onClick={closeEdit} className={`${buttonClass('quiet')} w-full`}>Cancelar</button>}
            </div>
          </form>
        </SealedPanel>
      </div>
    </div>
  );
}
