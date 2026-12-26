import { useState } from 'react';
import { apiMessage } from '../../services/api';
import { tabService, tabTotal } from '../../services/tabService';
import type { StockItemWithMetrics } from '../../types/stock';
import type { Tab, TabLine, TabStatus } from '../../types/tab';
import { formatCurrency, normalizeText, roundMoney } from '../../utils/format';
import { FieldError, Icon, Segmented } from '../../components/ui';
import Modal from '../../components/ui/Modal';
import { buttonClass, iconButtonClass, inputClass } from '../../components/ui/styles';
import { TAB_STATUS } from './labels';

interface TabModalProps {
  tab: Tab | null;
  customerName: string;
  items: StockItemWithMetrics[];
  /** Crédito do cliente; null quando a comanda não tem cadastro. */
  balance: number | null;
  onClose: () => void;
  onChanged: () => void;
  onUpdated: (tab: Tab) => void;
  onFinished: (message: string) => void;
}

type Product = Omit<TabLine, 'qty'> & { stock: number };

export default function TabModal({ tab, customerName, ...rest }: TabModalProps) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal open={!!tab} onClose={() => { if (!busy) rest.onClose(); }} title={customerName} description={tab && `${TAB_STATUS[tab.status].label}${tab.status === 'closed' ? ', falta pagar' : ''}${tab.customerId ? '' : ' · sem cadastro'}`} size="lg">
      {tab && <TabContent key={tab.id} tab={tab} {...rest} busy={busy} setBusy={setBusy} />}
    </Modal>
  );
}

interface ContentProps extends Omit<TabModalProps, 'tab' | 'customerName'> {
  tab: Tab;
  busy: boolean;
  setBusy: (busy: boolean) => void;
}

function TabContent({ tab, items, balance, onChanged, onUpdated, onFinished, busy, setBusy }: ContentProps) {
  const [search, setSearch] = useState('');
  const [method, setMethod] = useState<'cash' | 'credit'>('cash');
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [error, setError] = useState('');
  // Toques ainda não confirmados: a conta só fecha com o total certo.
  const [pending, setPending] = useState(0);
  // O que já estava na comanda vem primeiro. A ordem não muda durante o uso, para não trocar o item sob o dedo.
  const [firstIds] = useState(() => new Set(tab.lines.map((l) => l.itemId)));

  const total = tabTotal(tab);
  const qtyOf = (itemId: string) => tab.lines.find((l) => l.itemId === itemId)?.qty ?? 0;

  const products: Product[] = [
    ...items.map((i) => {
      const line = tab.lines.find((l) => l.itemId === i.id);
      return { itemId: i.id, name: line?.name ?? i.name, unitPrice: line?.unitPrice ?? i.salePrice, stock: i.currentStock };
    }),
    // Itens excluídos do Estoque continuam na conta de quem consumiu.
    ...tab.lines.filter((l) => !items.some((i) => i.id === l.itemId)).map((l) => ({ itemId: l.itemId, name: l.name, unitPrice: l.unitPrice, stock: 0 })),
  ];
  const visible = products
    .filter((p) => normalizeText(p.name).includes(normalizeText(search.trim())))
    .sort((a, b) => Number(firstIds.has(b.itemId)) - Number(firstIds.has(a.itemId)) || a.name.localeCompare(b.name, 'pt-BR'));

  const change = async (itemId: string, delta: number) => {
    setError('');
    setPending((n) => n + 1);
    try {
      await tabService.changeItem(tab.id, itemId, delta);
    } catch (e) {
      console.error('Error changing tab item:', e);
      setError(apiMessage(e, 'Não foi possível alterar a comanda. Confira a quantidade e tente de novo.'));
    }
    setPending((n) => n - 1);
    onChanged();
  };

  const run = async (action: () => Promise<void>, success: string, failure: string) => {
    setBusy(true);
    setError('');
    try {
      await action();
      onFinished(success);
    } catch (e) {
      console.error('Error updating tab:', e);
      setError(apiMessage(e, failure));
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  const setStatus = async (status: Exclude<TabStatus, 'paid'>) => {
    setBusy(true);
    setError('');
    try {
      onUpdated(await tabService.setStatus(tab.id, status));
    } catch (e) {
      console.error('Error changing tab status:', e);
      setError(apiMessage(e, status === 'closed' ? 'Não foi possível fechar a conta. Tente de novo.' : 'Não foi possível reabrir a comanda. Tente de novo.'));
    } finally {
      setBusy(false);
      onChanged();
    }
  };

  if (tab.status === 'closed') {
    const credit = method === 'credit' ? Math.min(balance ?? 0, total) : 0;
    const cash = roundMoney(total - credit);
    return (
      <div className="space-y-5">
        <ul className="divide-y divide-line-soft border-y border-line">
          {tab.lines.map((l) => (
            <li key={l.itemId} className="py-2.5 flex gap-3 text-sm">
              <span className="flex-1 min-w-0 break-words">{l.qty}× {l.name}</span>
              <span className="font-semibold whitespace-nowrap">{formatCurrency(l.qty * l.unitPrice)}</span>
            </li>
          ))}
        </ul>
        <p className="flex items-baseline justify-between gap-3"><span className="text-muted">Total</span><span className="text-3xl font-extrabold">{formatCurrency(total)}</span></p>
        {balance !== null && balance > 0 ? (
          <div className="space-y-3">
            <Segmented label="Forma de pagamento" value={method} onChange={setMethod} options={[{ value: 'cash', label: 'Dinheiro' }, { value: 'credit', label: 'Crédito da loja' }]} />
            {method === 'credit' && (
              <dl className="text-sm space-y-1.5">
                <div className="flex justify-between gap-3"><dt className="text-muted">Crédito usado</dt><dd className="font-semibold">{formatCurrency(credit)}</dd></div>
                {cash > 0 && <div className="flex justify-between gap-3 text-rare"><dt>Falta receber em dinheiro</dt><dd className="font-semibold">{formatCurrency(cash)}</dd></div>}
                <div className="flex justify-between gap-3"><dt className="text-muted">Crédito que sobra</dt><dd className="font-semibold">{formatCurrency(roundMoney(balance - credit))}</dd></div>
              </dl>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted">Pagamento em dinheiro. {balance === null ? 'Só clientes cadastrados têm crédito da loja.' : 'Este cliente não tem crédito da loja.'}</p>
        )}
        <div className="space-y-2">
          <FieldError message={error} />
          <button
            type="button"
            disabled={busy}
            onClick={() => run(
              () => tabService.payTab(tab.id, method === 'credit', cash),
              cash > 0 ? `Comanda paga. ${formatCurrency(cash)} no caixa.` : 'Comanda paga com crédito da loja.',
              'Não foi possível confirmar o pagamento. Se a comanda continuar em Fechadas, nada foi cobrado: tente de novo.',
            )}
            className={buttonClass('primary', 'lg')}
          >
            {busy ? 'Aguarde…' : cash > 0 ? `Receber ${formatCurrency(cash)}` : 'Pagar com crédito'}
          </button>
          <button type="button" disabled={busy} onClick={() => setStatus('open')} className={`${buttonClass('quiet')} w-full`}>Reabrir comanda</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <Icon name="fa-magnifying-glass" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint text-sm" />
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar item" aria-label="Buscar item" className={`${inputClass()} pl-10!`} />
      </div>
      {visible.length === 0 && <p className="py-6 text-sm text-center text-muted">{products.length === 0 ? 'Cadastre os itens em Estoque primeiro.' : 'Nenhum item corresponde à busca.'}</p>}
      <ul className="divide-y divide-line-soft">
        {visible.map((p) => {
          const qty = qtyOf(p.itemId);
          return (
            <li key={p.itemId} className="py-2 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className={`font-semibold break-words ${qty === 0 && p.stock <= 0 ? 'text-muted' : ''}`}>{p.name}</p>
                <p className="text-xs text-muted">{formatCurrency(p.unitPrice)} · {p.stock > 0 ? `${p.stock} no estoque` : 'sem estoque'}</p>
              </div>
              <div className="flex items-center">
                {qty > 0 && (
                  <>
                    <button type="button" disabled={busy} onClick={() => change(p.itemId, -1)} aria-label={`Tirar 1 ${p.name}`} className={iconButtonClass}><Icon name="fa-minus" /></button>
                    <span aria-live="polite" className="min-w-7 text-center font-bold">{qty}</span>
                  </>
                )}
                <button type="button" disabled={busy || p.stock <= 0} onClick={() => change(p.itemId, 1)} aria-label={`Adicionar 1 ${p.name}`} className={`${iconButtonClass} bg-raised hover:bg-line!`}><Icon name="fa-plus" /></button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="sticky -bottom-5 sm:-bottom-6 -mb-5 sm:-mb-6 pb-5 sm:pb-6 pt-3 bg-surface border-t border-line space-y-2">
        <FieldError message={error} />
        {confirmCancel ? (
          <>
            <p className="text-sm text-muted">{tab.lines.length > 0 ? 'Excluir a comanda sem cobrar? Os itens voltam para o estoque.' : 'Excluir esta comanda vazia?'}</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" disabled={busy} onClick={() => run(() => tabService.cancelTab(tab.id), 'Comanda excluída.', 'Não foi possível excluir a comanda. Tente de novo.')} className={buttonClass('danger')}>Excluir comanda</button>
              <button type="button" autoFocus disabled={busy} onClick={() => setConfirmCancel(false)} className={buttonClass('secondary')}>Manter</button>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <p className="flex-1 min-w-0"><span className="block text-xs text-muted">Total</span><span className="block text-xl font-bold">{formatCurrency(total)}</span></p>
            <button type="button" onClick={() => setConfirmCancel(true)} aria-label="Excluir comanda" title="Excluir comanda" className={`${iconButtonClass} hover:text-rose-300!`}><Icon name="fa-trash" /></button>
            <button type="button" disabled={busy || tab.lines.length === 0 || pending > 0} onClick={() => setStatus('closed')} className={buttonClass()}>Fechar conta</button>
          </div>
        )}
      </div>
    </div>
  );
}
