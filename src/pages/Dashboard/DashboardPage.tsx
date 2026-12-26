import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { financeService } from '../../services/financeService';
import type { Transaction } from '../../types/finance';
import { formatCurrency } from '../../utils/format';
import TransactionList from '../../components/TransactionList';
import TransactionModal from '../../components/TransactionModal';
import { useToast } from '../../hooks/useToast';
import { EmptyState, Icon, ListSkeleton, LoadError, PageHeader, PanelHeading, SealedPanel, Stat, Stats, Toast } from '../../components/ui';
import { buttonClass, linkClass } from '../../components/ui/styles';

export default function DashboardPage() {
  const [balance, setBalance] = useState({ incomes: 0, expenses: 0, total: 0 });
  const [recent, setRecent] = useState<Transaction[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [creating, setCreating] = useState(false);
  const { toast, showToast } = useToast();

  useEffect(() => {
    let active = true;
    Promise.all([financeService.getBalance(), financeService.getTransactions()])
      .then(([b, transactions]) => {
        if (!active) return;
        setBalance(b);
        setRecent([...transactions].sort((a, z) => z.date.localeCompare(a.date)).slice(0, 6));
        setStatus('ready');
      })
      .catch((e) => {
        console.error('Error loading dashboard:', e);
        if (active) setStatus('error');
      });
    return () => { active = false; };
  }, [reloadKey]);

  // Sem dados carregados, um "R$ 0,00" seria lido como saldo real.
  const amount = (value: number) => (status === 'ready' ? formatCurrency(value) : '—');

  return (
    <div className="max-w-7xl mx-auto space-y-10">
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
      <PageHeader title="Caixa da Void Store" description="Saldo atual e últimas movimentações.">
        <Stats>
          <Stat label="Saldo em caixa" className={balance.total < 0 ? 'text-rose-300' : ''}>{amount(balance.total)}</Stat>
          <Stat label="Entradas" className="text-emerald-300">{amount(balance.incomes)}</Stat>
          <Stat label="Saídas" className="text-rose-300">{amount(balance.expenses)}</Stat>
        </Stats>
      </PageHeader>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-8 items-start">
        <section aria-labelledby="recent-title" className="min-w-0 order-2 xl:order-1">
          <div className="flex items-center justify-between mb-3">
            <h2 id="recent-title" className="text-lg font-bold">Últimas movimentações</h2>
            <Link to="/finance" className={`${linkClass} -my-2`}>Ver todas</Link>
          </div>
          {status === 'loading' && <ListSkeleton rows={6} label="Carregando movimentações" />}
          {status === 'error' && <LoadError message="Não foi possível carregar o caixa." onRetry={() => { setStatus('loading'); setReloadKey((k) => k + 1); }} />}
          {status === 'ready' && recent.length === 0 && (
            <EmptyState title="Nenhuma movimentação ainda.">
              <button type="button" onClick={() => setCreating(true)} className={linkClass}>Registrar a primeira transação</button>
            </EmptyState>
          )}
          {status === 'ready' && recent.length > 0 && <TransactionList transactions={recent} />}
        </section>

        <div className="order-1 xl:order-2">
          <SealedPanel>
            <PanelHeading title="No balcão" />
            <div className="mt-4 space-y-2">
              <Link to="/estoque" className={buttonClass('primary', 'lg')}><Icon name="fa-cart-shopping" />Vender da conveniência</Link>
              <Link to="/comandas" className={`${buttonClass('secondary')} w-full`}><Icon name="fa-receipt" />Comandas</Link>
              <button type="button" onClick={() => setCreating(true)} className={`${buttonClass('secondary')} w-full`}><Icon name="fa-plus" />Nova transação</button>
              <Link to="/torneios" className={`${buttonClass('secondary')} w-full`}><Icon name="fa-trophy" />Torneios</Link>
            </div>
          </SealedPanel>
        </div>
      </div>
    </div>
  );
}
