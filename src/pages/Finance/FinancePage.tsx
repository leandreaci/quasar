import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router';
import { financeService } from '../../services/financeService';
import type { Transaction, TransactionType } from '../../types/finance';
import { formatCurrency } from '../../utils/format';
import TransactionList from '../../components/TransactionList';
import TransactionModal from '../../components/TransactionModal';
import { useToast } from '../../hooks/useToast';
import { EmptyState, Icon, ListSkeleton, LoadError, PageHeader, Segmented, Stat, Stats, Toast } from '../../components/ui';
import { buttonClass, inputClass, linkClass } from '../../components/ui/styles';
import CategoryBreakdown from './CategoryBreakdown';

type TypeFilter = 'all' | TransactionType;

const TYPE_OPTIONS = [
  { value: 'all', label: 'Tudo' },
  { value: 'income', label: 'Entradas' },
  { value: 'expense', label: 'Saídas' },
] as const;

/** Limites no fuso local: o dia final entra inteiro no período. */
const startOfDay = (day: string) => new Date(`${day}T00:00:00`).getTime();
const endOfDay = (day: string) => new Date(`${day}T23:59:59.999`).getTime();

const sumOf = (list: Transaction[], type: TransactionType) =>
  list.reduce((acc, t) => (t.type === type ? acc + t.amount : acc), 0);

export default function FinancePage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [creating, setCreating] = useState(false);
  const { toast, showToast } = useToast();
  const [type, setType] = useState<TypeFilter>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    let active = true;
    financeService.getTransactions()
      .then((data) => {
        if (!active) return;
        setTransactions([...data].sort((a, b) => b.date.localeCompare(a.date)));
        setStatus('ready');
      })
      .catch((e) => {
        console.error('Error fetching transactions:', e);
        if (active) setStatus('error');
      });
    return () => { active = false; };
  }, [reloadKey]);

  const retry = () => {
    setStatus('loading');
    setReloadKey((k) => k + 1);
  };

  const inPeriod = useMemo(() => transactions.filter((t) => {
    const time = new Date(t.date).getTime();
    return (!startDate || time >= startOfDay(startDate)) && (!endDate || time <= endOfDay(endDate));
  }), [transactions, startDate, endDate]);

  const visible = useMemo(
    () => (type === 'all' ? inPeriod : inPeriod.filter((t) => t.type === type)),
    [inPeriod, type],
  );

  const incomes = sumOf(inPeriod, 'income');
  const expenses = sumOf(inPeriod, 'expense');
  const total = incomes - expenses;
  const hasPeriod = !!startDate || !!endDate;
  const hasFilters = hasPeriod || type !== 'all';
  const amount = (value: number) => (status === 'ready' ? formatCurrency(value) : '—');

  const clearFilters = () => {
    setType('all');
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <Toast toast={toast} />
      <TransactionModal
        open={creating}
        onClose={() => setCreating(false)}
        onSaved={(type) => {
          setCreating(false);
          showToast(type === 'income' ? 'Entrada lançada no caixa.' : 'Saída lançada no caixa.');
          setReloadKey((k) => k + 1);
        }}
      />
      <PageHeader title="Financeiro" description="Entradas e saídas do caixa da loja.">
        <Stats>
          <Stat label={hasPeriod ? 'Saldo do período' : 'Saldo em caixa'} className={total < 0 ? 'text-rose-300' : ''}>{amount(total)}</Stat>
          <Stat label="Entradas" className="text-emerald-300">{amount(incomes)}</Stat>
          <Stat label="Saídas" className="text-rose-300">{amount(expenses)}</Stat>
        </Stats>
      </PageHeader>

      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end gap-3">
        <Segmented label="Tipo de lançamento" value={type} options={TYPE_OPTIONS} onChange={setType} />
        <div className="grid grid-cols-2 gap-3 sm:w-84">
          <label>
            <span className="block text-xs font-semibold text-muted mb-1.5">De</span>
            <input type="date" value={startDate} max={endDate || undefined} onChange={(e) => setStartDate(e.target.value)} className={`${inputClass()} px-2.5!`} />
          </label>
          <label>
            <span className="block text-xs font-semibold text-muted mb-1.5">Até</span>
            <input type="date" value={endDate} min={startDate || undefined} onChange={(e) => setEndDate(e.target.value)} className={`${inputClass()} px-2.5!`} />
          </label>
        </div>
        {hasFilters && (
          <button type="button" onClick={clearFilters} className={buttonClass('quiet')}>Limpar filtros</button>
        )}
        <div className="grid grid-cols-2 gap-3 sm:flex sm:ml-auto">
          <Link to="/finance/categories" className={`${buttonClass('secondary')} px-2! sm:px-4!`}>
            <Icon name="fa-tags" />
            Categorias
          </Link>
          <button type="button" onClick={() => setCreating(true)} className={`${buttonClass()} px-2! sm:px-4! whitespace-nowrap`}>
            <Icon name="fa-plus" />
            Nova transação
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-x-8 gap-y-10 items-start">
        <section aria-labelledby="history-title" className="min-w-0">
          <div className="flex items-baseline justify-between mb-3">
            <h2 id="history-title" className="text-lg font-bold">Histórico</h2>
            {status === 'ready' && (
              <p className="text-sm text-muted">{visible.length} {visible.length === 1 ? 'lançamento' : 'lançamentos'}</p>
            )}
          </div>
          {status === 'loading' && <ListSkeleton label="Carregando lançamentos" />}
          {status === 'error' && <LoadError message="Não foi possível carregar os lançamentos." onRetry={retry} />}
          {status === 'ready' && visible.length > 0 && <TransactionList transactions={visible} />}
          {status === 'ready' && visible.length === 0 && (
            hasFilters ? (
              <EmptyState title="Nenhum lançamento com esses filtros.">
                <button type="button" onClick={clearFilters} className={linkClass}>Limpar filtros</button>
              </EmptyState>
            ) : (
              <EmptyState title="O caixa ainda não tem lançamentos.">
                <button type="button" onClick={() => setCreating(true)} className={linkClass}>Registrar a primeira transação</button>
              </EmptyState>
            )
          )}
        </section>

        {status === 'ready' && transactions.length > 0 && <CategoryBreakdown transactions={inPeriod} typeFilter={type} />}
      </div>
    </div>
  );
}
