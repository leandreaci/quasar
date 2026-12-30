import { useState, useEffect, useMemo, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { apiMessage } from '../../services/api';
import { customerService } from '../../services/customerService';
import { customerSchema } from '../../schemas/customerSchema';
import type { Customer, CustomerInput } from '../../types/customer';
import { formatCurrency, formatDateTime, formatPhone, normalizeText, onlyDigits } from '../../utils/format';
import { useToast } from '../../hooks/useToast';
import { EmptyState, Field, FieldError, Icon, ListSkeleton, LoadError, PageHeader, Stat, Stats, Toast } from '../../components/ui';
import Modal from '../../components/ui/Modal';
import { buttonClass, iconButtonClass, inputClass, linkClass } from '../../components/ui/styles';
import CreditModal from './CreditModal';

const EMPTY_FORM: CustomerInput = { name: '', email: '', phone: '', ligaId: '', address: '' };

const matches = (customer: Customer, search: string) => {
  const term = normalizeText(search.trim());
  const digits = onlyDigits(search);
  return normalizeText(`${customer.name} ${customer.email ?? ''} ${customer.address}`).includes(term) || (digits !== '' && customer.phone.includes(digits));
};

/** Sem e-mail, continua focável (aria-disabled) para o motivo aparecer também no teclado e no toque. */
function CreditButton({ customer, onClick }: { customer: Customer; onClick: () => void }) {
  const action = customer.ligaCreditAt ? 'Atualizar saldo' : 'Consultar saldo';
  const label = `${action} de ${customer.name}`;
  if (customer.email) {
    return <button type="button" onClick={onClick} aria-label={label} className={linkClass}>{action}</button>;
  }
  const tooltipId = `credit-tooltip-${customer.id}`;
  return (
    <span className="group relative inline-block">
      <button type="button" aria-disabled="true" aria-label={label} aria-describedby={tooltipId} className={`${linkClass} text-faint! no-underline! cursor-not-allowed!`}>{action}</button>
      <span id={tooltipId} role="tooltip" className="invisible absolute bottom-full left-0 z-20 w-56 rounded-lg border border-line bg-raised px-3 py-2 text-sm text-fg shadow-lg group-hover:visible group-focus-within:visible">
        O e-mail é obrigatório para consultar o saldo. Edite o cliente para cadastrar.
      </span>
    </span>
  );
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [creditId, setCreditId] = useState<string | null>(null);
  const creditFor = customers.find((c) => c.id === creditId) ?? null;
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const { toast, showToast } = useToast();

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(customerSchema),
    defaultValues: EMPTY_FORM,
  });

  useEffect(() => {
    let active = true;
    customerService.getCustomers()
      .then((data) => {
        if (!active) return;
        setCustomers([...data].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')));
        setStatus('ready');
      })
      .catch((e) => {
        console.error('Error fetching customers:', e);
        if (active) setStatus('error');
      });
    return () => { active = false; };
  }, [reloadKey]);

  const reload = () => setReloadKey((k) => k + 1);

  const replaceCustomer = useCallback((updated: Customer) => setCustomers((list) => list.map((c) => (c.id === updated.id ? updated : c))), []);

  const filtered = useMemo(() => customers.filter((c) => matches(c, searchTerm)), [customers, searchTerm]);

  /** Sem cliente, abre o cadastro; com cliente, abre a edição. */
  const openForm = (customer: Customer | null) => {
    setEditing(customer);
    setSaveError('');
    reset(customer ? { name: customer.name, email: customer.email ?? '', phone: formatPhone(customer.phone), ligaId: customer.ligaId ?? '', address: customer.address } : EMPTY_FORM);
    setFormOpen(true);
  };

  const closeForm = () => {
    if (!saving) setFormOpen(false);
  };

  const onSubmit = async (form: CustomerInput) => {
    const data = { ...form, phone: onlyDigits(form.phone) };
    setSaving(true);
    setSaveError('');
    try {
      if (editing) {
        await customerService.updateCustomer(editing.id, data);
        showToast('Alterações salvas.');
      } else {
        await customerService.createCustomer(data);
        showToast('Cliente cadastrado.');
      }
      setFormOpen(false);
      reload();
    } catch (e) {
      console.error('Error saving customer:', e);
      setSaveError(apiMessage(e, 'Não foi possível salvar. Seus dados continuam aqui; tente de novo.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await customerService.deleteCustomer(id);
      showToast('Cliente excluído.');
      reload();
    } catch (e) {
      console.error('Error deleting customer:', e);
      showToast(apiMessage(e, 'Não foi possível excluir o cliente.'), 'error');
    } finally {
      setConfirmDelete(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <Toast toast={toast} />
      <PageHeader title="Clientes" description="Contato e endereço de quem compra na loja.">
        {status === 'ready' && <Stats><Stat label="Cadastrados">{customers.length}</Stat></Stats>}
      </PageHeader>

      <section aria-label="Lista de clientes" className="min-w-0 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Icon name="fa-magnifying-glass" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint text-sm" />
            <input type="search" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Buscar por nome, e-mail, telefone ou endereço" aria-label="Buscar cliente" className={`${inputClass()} pl-10!`} />
          </div>
          <button type="button" onClick={() => openForm(null)} className={buttonClass()}><Icon name="fa-plus" />Novo cliente</button>
        </div>

        {status === 'loading' && <ListSkeleton label="Carregando clientes" />}
        {status === 'error' && <LoadError message="Não foi possível carregar os clientes." onRetry={() => { setStatus('loading'); reload(); }} />}
        {status === 'ready' && filtered.length === 0 && (
          customers.length === 0 ? (
            <EmptyState title="Nenhum cliente ainda.">
              <button type="button" onClick={() => openForm(null)} className={linkClass}>Cadastrar o primeiro cliente</button>
            </EmptyState>
          ) : (
            <EmptyState title="Nenhum cliente corresponde à busca.">
              <button type="button" onClick={() => setSearchTerm('')} className={linkClass}>Limpar busca</button>
            </EmptyState>
          )
        )}
        {status === 'ready' && filtered.length > 0 && (
          <ul className="divide-y divide-line-soft border-y border-line">
            {filtered.map((customer) => (
              <li key={customer.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 px-2">
                <div className="flex-1 min-w-0 md:grid md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_9rem_minmax(0,1.3fr)_11rem] md:items-center md:gap-x-6">
                  <div className="min-w-0">
                    <p className="font-semibold break-words">{customer.name}</p>
                    <p className="text-sm text-muted break-words">{customer.email || 'Sem e-mail'}</p>
                  </div>
                  <a href={`tel:+55${customer.phone}`} className={linkClass}>{formatPhone(customer.phone)}</a>
                  <p className="text-sm text-muted break-words">{customer.address || 'Sem endereço'}</p>
                  <div>
                    <p className="text-xs text-muted">Saldo na Liga</p>
                    <p className="font-semibold">{customer.ligaCreditAt && customer.ligaCredit !== null ? formatCurrency(customer.ligaCredit) : '—'}</p>
                    {customer.ligaCreditAt && <p className="text-xs text-muted">em {formatDateTime(customer.ligaCreditAt)}</p>}
                    <CreditButton customer={customer} onClick={() => setCreditId(customer.id)} />
                    {customer.credit > 0 && <p className="text-sm text-muted">{formatCurrency(customer.credit)} no Quasar</p>}
                  </div>
                </div>
                {confirmDelete === customer.id ? (
                  <div className="grid grid-cols-2 gap-2 w-full sm:flex sm:w-auto">
                    <button type="button" onClick={() => handleDelete(customer.id)} className={buttonClass('danger', 'sm')}>Excluir cliente</button>
                    <button type="button" autoFocus onClick={() => setConfirmDelete(null)} className={buttonClass('secondary', 'sm')}>Manter</button>
                  </div>
                ) : (
                  <div className="flex">
                    <button type="button" onClick={() => openForm(customer)} aria-label={`Editar ${customer.name}`} title="Editar" className={iconButtonClass}><Icon name="fa-pen" /></button>
                    <button type="button" onClick={() => setConfirmDelete(customer.id)} aria-label={`Excluir ${customer.name}`} title="Excluir" className={`${iconButtonClass} hover:text-rose-300!`}><Icon name="fa-trash" /></button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <CreditModal customer={creditFor} onClose={() => setCreditId(null)} onRefreshed={replaceCustomer} onSaved={(message) => { setCreditId(null); showToast(message); reload(); }} />

      <Modal open={formOpen} onClose={closeForm} title={editing ? 'Editar cliente' : 'Novo cliente'} description={editing?.name} keepOnOutsideClick>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Nome" error={errors.name?.message}>
            <input type="text" data-autofocus autoComplete="off" {...register('name')} aria-invalid={!!errors.name} className={inputClass(!!errors.name)} />
          </Field>
          <Field label="E-mail" error={errors.email?.message}>
            <input type="email" autoComplete="off" placeholder="nome@exemplo.com" {...register('email')} aria-invalid={!!errors.email} className={inputClass(!!errors.email)} />
          </Field>
          <Field label="Telefone" error={errors.phone?.message}>
            <input
              type="tel"
              inputMode="numeric"
              autoComplete="off"
              placeholder="(11) 98765-4321"
              aria-invalid={!!errors.phone}
              {...register('phone', { onChange: (e) => { e.target.value = formatPhone(e.target.value); } })}
              className={inputClass(!!errors.phone)}
            />
          </Field>
          <Field label="Nick na Liga (opcional)" error={errors.ligaId?.message}>
            <input type="text" autoComplete="off" autoCapitalize="none" spellCheck={false} {...register('ligaId')} aria-invalid={!!errors.ligaId} className={inputClass(!!errors.ligaId)} />
          </Field>
          <Field label="Endereço (opcional)" error={errors.address?.message}>
            <input type="text" autoComplete="off" placeholder="Rua, número, bairro e cidade" {...register('address')} className={inputClass(!!errors.address)} />
          </Field>
          <div className="space-y-2 pt-2">
            <FieldError message={saveError} />
            <button type="submit" disabled={saving} className={buttonClass('primary', 'lg')}>
              {saving ? 'Salvando…' : editing ? 'Salvar alterações' : 'Cadastrar cliente'}
            </button>
            <button type="button" onClick={closeForm} disabled={saving} className={`${buttonClass('quiet')} w-full`}>Cancelar</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
