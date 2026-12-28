import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { stockService } from '../../services/stockService';
import { LOW_STOCK_THRESHOLD, type StockItemWithMetrics } from '../../types/stock';
import { formatCurrency } from '../../utils/format';
import { EmptyState, Icon, ListSkeleton, LoadError, PageHeader, Stat, Stats } from '../../components/ui';
import { buttonClass, inputClass, linkClass } from '../../components/ui/styles';

const DEFAULT_TARGET = '10';
const MAX_TARGET = 9999;

/** Quantidade desejada por item, ou null enquanto o campo está vazio ou inválido. */
const parseTarget = (value: string): number | null => {
  const target = Number(value);
  return Number.isInteger(target) && target >= 1 && target <= MAX_TARGET ? target : null;
};

export default function LowStockPage() {
  const [items, setItems] = useState<StockItemWithMetrics[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [targetText, setTargetText] = useState(DEFAULT_TARGET);

  useEffect(() => {
    let active = true;
    stockService.getItems()
      .then((data) => {
        if (!active) return;
        setItems(data);
        setStatus('ready');
      })
      .catch((e) => {
        console.error('Error loading low stock:', e);
        if (active) setStatus('error');
      });
    return () => { active = false; };
  }, [reloadKey]);

  // Primeiro o que está mais perto de faltar; no empate, o que mais sai.
  const low = useMemo(() => items
    .filter((i) => i.currentStock <= LOW_STOCK_THRESHOLD)
    .sort((a, b) => a.currentStock - b.currentStock || b.exitsQty - a.exitsQty || a.name.localeCompare(b.name, 'pt-BR')), [items]);

  const target = parseTarget(targetText);
  const toBuy = (item: StockItemWithMetrics) => (target === null ? null : Math.max(0, target - item.currentStock));
  const cost = target === null ? null : low.reduce((acc, i) => acc + (toBuy(i) ?? 0) * i.unitCost, 0);
  const soldOut = low.filter((i) => i.currentStock <= 0).length;
  const count = (value: number) => (status === 'ready' ? value : '—');
  const cell = 'px-2 py-3';

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <PageHeader title="Estoque baixo" back={{ to: '/relatorios', label: 'Voltar para Relatórios' }} description={`Itens da conveniência com ${LOW_STOCK_THRESHOLD} unidades ou menos.`}>
        <Stats>
          <Stat label="Esgotados" className={status === 'ready' && soldOut ? 'text-rose-300' : ''}>{count(soldOut)}</Stat>
          <Stat label="Acabando" className={status === 'ready' && low.length > soldOut ? 'text-rare' : ''}>{count(low.length - soldOut)}</Stat>
          <Stat label="Custo para repor">{status === 'ready' && cost !== null ? formatCurrency(cost) : '—'}</Stat>
        </Stats>
      </PageHeader>

      {status === 'loading' && <ListSkeleton rows={6} label="Carregando estoque" />}
      {status === 'error' && (
        <LoadError message="Não foi possível carregar o estoque." onRetry={() => { setStatus('loading'); setReloadKey((k) => k + 1); }} />
      )}
      {status === 'ready' && low.length === 0 && (
        items.length === 0 ? (
          <EmptyState title="Nenhum item no estoque ainda.">
            <Link to="/estoque" className={linkClass}>Cadastrar itens no Estoque</Link>
          </EmptyState>
        ) : (
          <EmptyState title="Nenhum item com estoque baixo.">Todos têm mais de {LOW_STOCK_THRESHOLD} unidades.</EmptyState>
        )
      )}
      {status === 'ready' && low.length > 0 && (
        <section aria-label="Itens com estoque baixo" className="@container min-w-0 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <label>
                <span className="block text-xs font-semibold text-muted mb-1.5">Repor até (unidades de cada)</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={MAX_TARGET}
                  step={1}
                  value={targetText}
                  onChange={(e) => setTargetText(e.target.value)}
                  aria-invalid={target === null}
                  aria-describedby={target === null ? 'target-error' : undefined}
                  className={`${inputClass(target === null)} w-32!`}
                />
              </label>
              {target === null && <p id="target-error" role="alert" className="mt-1.5 text-xs text-rose-300">Use um número inteiro de 1 a {MAX_TARGET}.</p>}
            </div>
            <Link to="/estoque" className={buttonClass('secondary')}><Icon name="fa-boxes-packing" />Registrar entrada no Estoque</Link>
          </div>

          <table className="w-full text-sm">
            <caption className="sr-only">Do menor para o maior estoque</caption>
            <thead>
              <tr className="text-right text-xs font-semibold text-muted border-b border-line">
                <th scope="col" className={`${cell} pl-0 text-left`}>Item</th>
                <th scope="col" className={cell}>Estoque</th>
                <th scope="col" className={`${cell} hidden @2xl:table-cell`}>Já saíram</th>
                <th scope="col" className={`${cell} hidden @2xl:table-cell`}>Custo un.</th>
                <th scope="col" className={cell}>Comprar</th>
                <th scope="col" className={`${cell} pr-0 hidden @md:table-cell`}>Custo</th>
              </tr>
            </thead>
            <tbody>
              {low.map((item) => {
                const empty = item.currentStock <= 0;
                const qty = toBuy(item);
                return (
                  <tr key={item.id} className="border-b border-line-soft text-right">
                    <th scope="row" className={`${cell} pl-0 text-left font-normal`}>
                      <p className="font-semibold break-words">{item.name}</p>
                      <p className="text-xs text-muted">{item.category}</p>
                    </th>
                    <td className={cell}>
                      <span className={`block font-bold ${empty ? 'text-rose-300' : 'text-rare'}`}>{item.currentStock}</span>
                      <span className="block text-xs text-muted">{empty ? 'esgotado' : 'acabando'}</span>
                    </td>
                    <td className={`${cell} hidden @2xl:table-cell`}>{item.exitsQty}</td>
                    <td className={`${cell} hidden @2xl:table-cell whitespace-nowrap`}>{formatCurrency(item.unitCost)}</td>
                    <td className={`${cell} font-bold`}>{qty ?? '—'}</td>
                    <td className={`${cell} pr-0 hidden @md:table-cell whitespace-nowrap`}>{qty === null ? '—' : formatCurrency(qty * item.unitCost)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
