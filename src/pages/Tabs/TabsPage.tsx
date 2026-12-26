import { useEffect, useState } from 'react';
import { apiMessage } from '../../services/api';
import { customerService } from '../../services/customerService';
import { stockService } from '../../services/stockService';
import { tabService, tabSummary, tabTotal } from '../../services/tabService';
import type { Customer } from '../../types/customer';
import type { StockItemWithMetrics } from '../../types/stock';
import type { Tab, TabStatus } from '../../types/tab';
import { formatCurrency, normalizeText, roundMoney } from '../../utils/format';
import { useToast } from '../../hooks/useToast';
import { EmptyState, Icon, ListSkeleton, LoadError, PageHeader, Segmented, Stat, Stats, Toast } from '../../components/ui';
import { buttonClass, inputClass, linkClass } from '../../components/ui/styles';
import NewTabModal from './NewTabModal';
import TabModal from './TabModal';
import { TAB_STATUS, TAB_STATUS_OPTIONS } from './labels';

const MAX_PAID = 50;

const when = (iso: string) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

const paidWith = ({ payment }: Tab) => {
  if (!payment || payment.credit === 0) return 'Dinheiro';
  if (payment.cash === 0) return 'Crédito da loja';
  return `${formatCurrency(payment.credit)} em crédito e ${formatCurrency(payment.cash)} em dinheiro`;
};

const history = (tab: Tab) => {
  if (tab.status === 'paid') return `Paga em ${when(tab.paidAt!)} · ${paidWith(tab)}`;
  if (tab.status === 'closed') return `Fechada em ${when(tab.closedAt!)} · falta pagar`;
  return `Aberta em ${when(tab.openedAt)}`;
};

interface PageData {
  tabs: Tab[];
  customers: Customer[];
  items: StockItemWithMetrics[];
}

export default function TabsPage() {
  const [data, setData] = useState<PageData>({ tabs: [], customers: [], items: [] });
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [view, setView] = useState<TabStatus>('open');
  const [search, setSearch] = useState('');
  const [picking, setPicking] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reopeningId, setReopeningId] = useState<string | null>(null);
  const { toast, showToast } = useToast();

  useEffect(() => {
    let active = true;
    Promise.all([tabService.getTabs(), customerService.getCustomers(), stockService.getItems()])
      .then(([tabs, customers, items]) => {
        if (!active) return;
        setData({ tabs, customers: [...customers].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')), items });
        setStatus('ready');
      })
      .catch((e) => {
        console.error('Error fetching tabs:', e);
        // Uma falha ao atualizar não apaga as comandas que já estão na tela.
        if (active) setStatus((s) => (s === 'ready' ? s : 'error'));
      });
    return () => { active = false; };
  }, [reloadKey]);

  // Ao voltar para esta tela, traz o que mudou em outros aparelhos.
  useEffect(() => {
    const refresh = () => { if (document.visibilityState === 'visible') setReloadKey((k) => k + 1); };
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, []);

  const reload = () => setReloadKey((k) => k + 1);

  const { tabs, customers, items } = data;
  const nameOf = (tab: Tab) => customers.find((c) => c.id === tab.customerId)?.name ?? tab.customerName;
  const withStatus = (s: TabStatus) => tabs.filter((t) => t.status === s);
  const unpaid = tabs.filter((t) => t.status !== 'paid');
  const matching = withStatus(view).filter((t) => normalizeText(nameOf(t)).includes(normalizeText(search.trim())));
  const visible = view === 'paid' ? matching.slice(0, MAX_PAID) : matching;
  const selected = unpaid.find((t) => t.id === selectedId) ?? null;

  const updateTab = (tab: Tab) => {
    setData((prev) => ({ ...prev, tabs: [...prev.tabs.filter((t) => t.id !== tab.id), tab] }));
    setView(tab.status);
  };

  const reopen = async (tab: Tab) => {
    setReopeningId(tab.id);
    try {
      updateTab(await tabService.setStatus(tab.id, 'open'));
      setSelectedId(tab.id);
    } catch (e) {
      console.error('Error reopening tab:', e);
      showToast(apiMessage(e, 'Não foi possível reabrir a comanda. Tente de novo.'), 'error');
    } finally {
      setReopeningId(null);
      reload();
    }
  };

  const pickCustomer = async (customer: { id?: string; name: string }) => {
    const tab = await tabService.openTab(customer);
    updateTab(tab);
    setPicking(false);
    setSelectedId(tab.id);
    reload();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <Toast toast={toast} />
      <PageHeader title="Comandas" description="O que cada cliente pegou e ainda vai pagar.">
        {status === 'ready' && (
          <Stats>
            <Stat label="Abertas">{withStatus('open').length}</Stat>
            <Stat label="Fechadas" className={withStatus('closed').length ? 'text-rare' : ''}>{withStatus('closed').length}</Stat>
            <Stat label="A receber">{formatCurrency(roundMoney(unpaid.reduce((acc, t) => acc + tabTotal(t), 0)))}</Stat>
          </Stats>
        )}
      </PageHeader>

      <NewTabModal
        open={picking}
        customers={customers}
        unpaidByCustomer={new Map(unpaid.flatMap((t) => (t.customerId ? [[t.customerId, t.status] as const] : [])))}
        onClose={() => setPicking(false)}
        onPick={pickCustomer}
      />
      <TabModal
        tab={selected}
        customerName={selected ? nameOf(selected) : ''}
        items={items}
        balance={selected?.customerId ? customers.find((c) => c.id === selected.customerId)?.credit ?? 0 : null}
        onClose={() => setSelectedId(null)}
        onChanged={reload}
        onUpdated={updateTab}
        onFinished={(message) => { setSelectedId(null); showToast(message); reload(); }}
      />

      <section aria-label="Lista de comandas" className="min-w-0 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Icon name="fa-magnifying-glass" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint text-sm" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar pelo cliente" aria-label="Buscar comanda" className={`${inputClass()} pl-10!`} />
          </div>
          <Segmented label="Situação" value={view} onChange={setView} options={TAB_STATUS_OPTIONS} />
          <button type="button" disabled={status !== 'ready'} onClick={() => setPicking(true)} className={buttonClass()}><Icon name="fa-plus" />Nova comanda</button>
        </div>

        {status === 'loading' && <ListSkeleton label="Carregando comandas" />}
        {status === 'error' && <LoadError message="Não foi possível carregar as comandas." onRetry={() => { setStatus('loading'); reload(); }} />}
        {status === 'ready' && visible.length === 0 && (
          search.trim() ? (
            <EmptyState title="Nenhuma comanda corresponde à busca.">
              <button type="button" onClick={() => setSearch('')} className={linkClass}>Limpar busca</button>
            </EmptyState>
          ) : view === 'open' ? (
            <EmptyState title={TAB_STATUS.open.empty}>
              <button type="button" onClick={() => setPicking(true)} className={linkClass}>Abrir a primeira comanda</button>
            </EmptyState>
          ) : <EmptyState title={TAB_STATUS[view].empty} />
        )}
        {status === 'ready' && visible.length > 0 && (
          <ul className="divide-y divide-line-soft border-y border-line">
            {visible.map((tab) => {
              const content = (
                <>
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold break-words">{nameOf(tab)}</span>
                    <span className="block text-sm text-muted line-clamp-2 break-words">{tabSummary(tab) || 'Nenhum item ainda'}</span>
                    <span className="block text-xs text-muted mt-0.5">{history(tab)}</span>
                  </span>
                  <span className="text-lg font-bold whitespace-nowrap">{formatCurrency(tabTotal(tab))}</span>
                </>
              );
              return (
                <li key={tab.id} className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
                  {tab.status === 'paid'
                    ? <div className="flex-1 min-w-0 flex items-center gap-4 py-3 px-2">{content}</div>
                    : <button type="button" onClick={() => setSelectedId(tab.id)} className="flex-1 min-w-0 flex items-center gap-4 py-3 px-2 text-left rounded-lg hover:bg-raised transition-colors cursor-pointer">{content}<Icon name="fa-chevron-right" className="text-xs text-faint" /></button>}
                  {tab.status === 'closed' && (
                    <button type="button" disabled={reopeningId !== null} onClick={() => reopen(tab)} aria-label={`Reabrir comanda de ${nameOf(tab)}`} className={`${buttonClass('secondary', 'sm')} mx-2 mb-3 sm:m-0`}>Reabrir</button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {view === 'paid' && matching.length > MAX_PAID && <p className="text-sm text-muted">Mostrando as {MAX_PAID} mais recentes. Busque pelo cliente para ver outras.</p>}
      </section>
    </div>
  );
}
