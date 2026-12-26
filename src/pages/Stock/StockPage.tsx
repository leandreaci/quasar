import { useState, useEffect, useMemo } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { stockService } from '../../services/stockService';
import { financeService } from '../../services/financeService';
import { formatCurrency } from '../../utils/format';
import { STOCK_CATEGORIES, type StockCategory, type StockItemWithMetrics } from '../../types/stock';
import { useToast } from '../../hooks/useToast';
import { EmptyState, Field, Gem, Icon, ListSkeleton, LoadError, PageHeader, Stat, Stats, Toast } from '../../components/ui';
import Modal from '../../components/ui/Modal';
import { buttonClass, iconButtonClass, inputClass, linkClass } from '../../components/ui/styles';

const schema = yup.object({
  name: yup.string().required('Informe o nome do item').min(3, 'Use pelo menos 3 caracteres'),
  category: yup.string().oneOf(STOCK_CATEGORIES, 'Selecione a categoria').required('Selecione a categoria'),
  unitCost: yup.number().typeError('Informe o custo').min(0, 'O custo não pode ser negativo').required('Informe o custo'),
  salePrice: yup.number().typeError('Informe o preço').min(0, 'O preço não pode ser negativo').required('Informe o preço'),
  initialQty: yup.number().typeError('Informe a quantidade').integer('Use números inteiros').min(0, 'A quantidade não pode ser negativa').required(),
}).required();

interface StockFormData {
  name: string;
  category: StockCategory;
  unitCost: number;
  salePrice: number;
  initialQty: number;
}

const EMPTY_FORM: StockFormData = { name: '', category: 'Bebidas', unitCost: 0, salePrice: 0, initialQty: 0 };
const LOW_STOCK_THRESHOLD = 5;

/** Faixas de margem expressas como raridade de carta. */
const RARITIES = [
  { key: 'mythic', label: 'Mítica', range: 'acima de 60%', min: 0.6 },
  { key: 'rare', label: 'Rara', range: '45 a 60%', min: 0.45 },
  { key: 'uncommon', label: 'Incomum', range: '35 a 45%', min: 0.35 },
  { key: 'common', label: 'Comum', range: 'abaixo de 35%', min: -Infinity },
] as const;
const rarityOf = (margin: number) => RARITIES.find((r) => margin >= r.min)!;

type SaleLine = { id: string; qty: number };

export default function StockPage() {
  const [items, setItems] = useState<StockItemWithMetrics[]>([]);
  const [fetching, setFetching] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [openModal, setOpenModal] = useState<'checkout' | 'item' | null>(null);
  const [editingItem, setEditingItem] = useState<StockItemWithMetrics | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | StockCategory>('all');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [restock, setRestock] = useState<{ item: StockItemWithMetrics; qty: string } | null>(null);
  const [sale, setSale] = useState<SaleLine[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<StockFormData>({
    resolver: yupResolver(schema) as unknown as Resolver<StockFormData>,
    defaultValues: EMPTY_FORM,
  });

  const { toast, showToast } = useToast();

  useEffect(() => {
    let active = true;
    stockService.getItems()
      .then((data) => { if (active) { setItems(data); setLoadError(false); } })
      .catch((e) => { console.error('Error fetching stock:', e); if (active) setLoadError(true); })
      .finally(() => active && setFetching(false));
    return () => { active = false; };
  }, [refreshTrigger]);

  const refresh = () => setRefreshTrigger((t) => t + 1);

  const filteredItems = useMemo(() => items.filter((i) =>
    i.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (categoryFilter === 'all' || i.category === categoryFilter)
  ), [items, searchTerm, categoryFilter]);

  const totals = useMemo(() => ({
    stockValue: items.reduce((acc, i) => acc + i.stockValue, 0),
    units: items.reduce((acc, i) => acc + i.currentStock, 0),
    avgMargin: items.length ? items.reduce((acc, i) => acc + i.marginPercent, 0) / items.length : 0,
    lowStock: items.filter((i) => i.currentStock <= LOW_STOCK_THRESHOLD).length,
  }), [items]);

  const saleRows = sale
    .map((l) => ({ ...l, item: items.find((i) => i.id === l.id) }))
    .filter((l): l is SaleLine & { item: StockItemWithMetrics } => !!l.item);
  const saleTotal = saleRows.reduce((acc, l) => acc + l.qty * l.item.salePrice, 0);
  const saleUnits = saleRows.reduce((acc, l) => acc + l.qty, 0);

  const setSaleQty = (item: StockItemWithMetrics, qty: number) => {
    const clamped = Math.max(0, Math.min(qty, item.currentStock));
    setSale((prev) => {
      if (clamped === 0) return prev.filter((l) => l.id !== item.id);
      if (prev.some((l) => l.id === item.id)) return prev.map((l) => l.id === item.id ? { ...l, qty: clamped } : l);
      return [...prev, { id: item.id, qty: clamped }];
    });
  };
  const qtyInSale = (id: string) => sale.find((l) => l.id === id)?.qty ?? 0;

  const handleLaunchSale = async () => {
    if (!saleRows.length) return;
    setSaving(true);
    try {
      await stockService.registerSale(saleRows.map(({ id, qty }) => ({ id, qty })));
      try {
        const categories = await financeService.getCategories();
        const category = categories.find((c) => /conveni/i.test(c.name)) ?? categories.find((c) => /outros/i.test(c.name)) ?? categories[0];
        const description = `Conveniência: ${saleRows.map((l) => `${l.qty}× ${l.item.name}`).join(', ')}`;
        await financeService.addTransaction({ description, amount: saleTotal, type: 'income', categoryId: category?.id });
        showToast(`Venda de ${formatCurrency(saleTotal)} lançada no caixa.`);
      } catch (e) {
        console.error('Error posting sale to finance:', e);
        showToast('Estoque atualizado, mas o lançamento no caixa falhou. Registre a entrada em Financeiro.', 'error');
      }
      clearSale();
      refresh();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Não foi possível registrar a venda.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const openNewItem = () => {
    setEditingItem(null);
    reset(EMPTY_FORM);
    setOpenModal('item');
  };

  const handleEditClick = (item: StockItemWithMetrics) => {
    setEditingItem(item);
    reset({ name: item.name, category: item.category, unitCost: item.unitCost, salePrice: item.salePrice, initialQty: item.initialQty });
    setOpenModal('item');
  };

  const closeForm = () => {
    setEditingItem(null);
    setOpenModal(null);
  };

  const clearSale = () => {
    setSale([]);
    setOpenModal(null);
  };

  const onSubmit = async (data: StockFormData) => {
    setSaving(true);
    try {
      if (editingItem) {
        await stockService.updateItem(editingItem.id, data);
        showToast('Alterações salvas.');
      } else {
        await stockService.createItem({ ...data, entriesQty: 0, exitsQty: 0 });
        showToast('Item cadastrado.');
      }
      closeForm();
      refresh();
    } catch (e) {
      console.error(e);
      showToast('Não foi possível salvar o item. Tente de novo.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await stockService.deleteItem(id);
      showToast('Item excluído.');
      setSale((prev) => prev.filter((l) => l.id !== id));
      refresh();
    } catch {
      showToast('Não foi possível excluir o item.', 'error');
    } finally {
      setConfirmDelete(null);
    }
  };

  const handleRestock = async () => {
    if (!restock) return;
    const qty = parseInt(restock.qty, 10);
    if (!qty || qty <= 0) {
      showToast('Informe uma quantidade maior que zero.', 'error');
      return;
    }
    try {
      await stockService.registerMovement(restock.item.id, 'entry', qty);
      showToast(`Entrada de ${qty} un. registrada.`);
      setRestock(null);
      refresh();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Não foi possível registrar a entrada.', 'error');
    }
  };

  const updateSaleQty = (item: StockItemWithMetrics, delta: number) => setSaleQty(item, qtyInSale(item.id) + delta);
  // Remover a última unidade encerra a revisão: não sobra nada para lançar.
  const checkoutOpen = openModal === 'checkout' && saleRows.length > 0;
  const percent = (value: number) => `${(value * 100).toFixed(1).replace('.', ',')}%`;
  const cell = 'px-2 py-3';

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <Toast toast={toast} />
      <PageHeader title="Estoque Conveniência" description="Bebidas e acessórios do balcão.">
        {!fetching && !loadError && (
          <Stats>
            <Stat label="Valor em estoque">{formatCurrency(totals.stockValue)}</Stat>
            <Stat label="Unidades">{totals.units}</Stat>
            <Stat label="Margem média">{percent(totals.avgMargin)}</Stat>
            <Stat label="Estoque baixo" className={totals.lowStock ? 'text-rare' : ''}>{totals.lowStock} {totals.lowStock === 1 ? 'item' : 'itens'}</Stat>
          </Stats>
        )}
      </PageHeader>

      <section aria-label="Itens em estoque" className="@container min-w-0 space-y-4">
        <div className="grid grid-cols-2 sm:flex gap-3">
          <div className="relative col-span-2 flex-1">
            <Icon name="fa-magnifying-glass" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint text-sm" />
            <input type="search" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Buscar item pelo nome" aria-label="Buscar item" className={`${inputClass()} pl-10!`} />
          </div>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as 'all' | StockCategory)} aria-label="Filtrar por categoria" className={`${inputClass()} sm:w-48!`}>
            <option value="all">Categorias</option>
            {STOCK_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button type="button" onClick={openNewItem} className={buttonClass('secondary')}><Icon name="fa-plus" />Novo item</button>
        </div>

        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted" aria-label="Margem por raridade">
          {RARITIES.map((r) => (
            <li key={r.key} className="flex items-center gap-2"><Gem rarity={r.key} />{r.label}: {r.range}</li>
          ))}
        </ul>

        {fetching ? (
          <ListSkeleton rows={7} label="Carregando estoque" />
        ) : loadError ? (
          <LoadError message="Não foi possível carregar o estoque." onRetry={refresh} />
        ) : items.length === 0 ? (
          <EmptyState title="Nenhum item no estoque ainda.">
            <button type="button" onClick={openNewItem} className={linkClass}>Cadastrar o primeiro item</button>
          </EmptyState>
        ) : filteredItems.length === 0 ? (
          <EmptyState title="Nenhum item corresponde à busca.">
            <button type="button" onClick={() => { setSearchTerm(''); setCategoryFilter('all'); }} className={linkClass}>Limpar filtros</button>
          </EmptyState>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-semibold text-muted border-b border-line">
                <th scope="col" className={`${cell} hidden @3xl:table-cell w-16`}>Nº</th>
                <th scope="col" className={cell}>Item</th>
                <th scope="col" className={`${cell} hidden @2xl:table-cell text-right`}>Venda</th>
                <th scope="col" className={`${cell} hidden @2xl:table-cell text-right`}>Margem</th>
                <th scope="col" className={`${cell} hidden @md:table-cell text-right`}>Estoque</th>
                <th scope="col" className={cell}><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => {
                const rarity = rarityOf(item.marginPercent);
                const low = item.currentStock <= LOW_STOCK_THRESHOLD;
                const empty = item.currentStock <= 0;
                const inSale = qtyInSale(item.id);
                const index = items.indexOf(item) + 1;
                return (
                  <tr key={item.id} className={`border-b border-line-soft ${inSale ? 'bg-void/10' : low && !empty ? 'bg-rare/[0.06]' : ''}`}>
                    <td className={`${cell} hidden @3xl:table-cell text-xs font-bold text-faint`}>{String(index).padStart(3, '0')}/{String(items.length).padStart(3, '0')}</td>
                    <td className={cell}>
                      <p className={`font-semibold break-words ${empty ? 'text-muted' : ''}`}>{item.name}</p>
                      <p className="hidden @2xl:block text-xs text-muted">{item.category} · custo {formatCurrency(item.unitCost)}</p>
                      <p className="@2xl:hidden mt-1 text-sm flex flex-wrap items-center gap-x-3">
                        <span>{formatCurrency(item.salePrice)}</span>
                        <span className="inline-flex items-center gap-2 text-xs text-muted"><Gem rarity={rarity.key} />{percent(item.marginPercent)}</span>
                        <span className={`@md:hidden text-xs font-semibold ${low ? 'text-rare' : 'text-fg'}`}>{empty ? 'Esgotado' : `${item.currentStock} un.${low ? ' · baixo' : ''}`}</span>
                      </p>
                    </td>
                    <td className={`${cell} hidden @2xl:table-cell text-right font-semibold whitespace-nowrap`}>{formatCurrency(item.salePrice)}</td>
                    <td className={`${cell} hidden @2xl:table-cell text-right whitespace-nowrap`}>
                      <span className="inline-flex items-center gap-2" title={`${rarity.label}: margem ${rarity.range}`}><Gem rarity={rarity.key} />{percent(item.marginPercent)}</span>
                      <span className="block text-xs text-muted">{formatCurrency(item.grossMargin)}</span>
                    </td>
                    <td className={`${cell} hidden @md:table-cell text-right whitespace-nowrap`}>
                      <span className={`font-bold ${low ? 'text-rare' : ''}`}>{item.currentStock}{empty ? ' · esgotado' : low ? ' · baixo' : ''}</span>
                      <span className="block text-xs text-muted">{formatCurrency(item.stockValue)}</span>
                    </td>
                    <td className={cell}>
                      {confirmDelete === item.id ? (
                        <div className="flex flex-col @md:flex-row justify-end gap-2">
                          <button type="button" onClick={() => handleDelete(item.id)} className={buttonClass('danger', 'sm')}>Excluir item</button>
                          <button type="button" autoFocus onClick={() => setConfirmDelete(null)} className={buttonClass('secondary', 'sm')}>Manter</button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap @md:flex-nowrap items-center justify-end w-30 @md:w-auto ml-auto">
                          <button
                            type="button"
                            onClick={() => updateSaleQty(item, 1)}
                            disabled={empty || inSale >= item.currentStock}
                            className={`${buttonClass('primary', 'sm')} w-full @md:w-22 px-2! @md:mr-1 whitespace-nowrap`}
                            aria-label={`Adicionar ${item.name} à venda${inSale ? `, ${inSale} na venda` : ''}`}
                          >
                            {inSale ? `${inSale} na venda` : 'Vender'}
                          </button>
                          <button type="button" onClick={() => setRestock({ item, qty: '' })} title="Registrar entrada" aria-label={`Registrar entrada de ${item.name}`} className={iconButtonClass}><Icon name="fa-boxes-packing" /></button>
                          <button type="button" onClick={() => handleEditClick(item)} title="Editar" aria-label={`Editar ${item.name}`} className={iconButtonClass}><Icon name="fa-pen" /></button>
                          <button type="button" onClick={() => setConfirmDelete(item.id)} title="Excluir" aria-label={`Excluir ${item.name}`} className={`${iconButtonClass} hover:text-rose-300!`}><Icon name="fa-trash" /></button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      {saleRows.length > 0 && (
        <div className="sticky bottom-4 z-20 flex items-center gap-2 p-3 pl-4 rounded-2xl bg-raised border border-line sm:max-w-xl sm:mx-auto">
          <p className="flex-1 min-w-0 text-sm text-muted">
            {saleUnits} {saleUnits === 1 ? 'item' : 'itens'} na venda
            <span className="block text-lg leading-tight font-bold text-fg">{formatCurrency(saleTotal)}</span>
          </p>
          <button type="button" onClick={() => setOpenModal('checkout')} className={buttonClass()}>Lançar no caixa</button>
        </div>
      )}

      <Modal open={checkoutOpen} onClose={() => { if (!saving) setOpenModal(null); }} title="Lançar no caixa" description="Confira os itens antes de confirmar.">
        <div className="space-y-5">
          <ul className="divide-y divide-line">
            {saleRows.map((l) => (
              <li key={l.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold line-clamp-2">{l.item.name}</p>
                  <p className="text-xs text-muted">{formatCurrency(l.item.salePrice)} cada</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button type="button" onClick={() => updateSaleQty(l.item, -1)} aria-label={`Diminuir ${l.item.name}`} className={`${iconButtonClass} bg-raised`}><Icon name="fa-minus" className="text-xs" /></button>
                  <span className="w-8 text-center font-bold">{l.qty}</span>
                  <button type="button" onClick={() => updateSaleQty(l.item, 1)} disabled={l.qty >= l.item.currentStock} aria-label={`Aumentar ${l.item.name}`} className={`${iconButtonClass} bg-raised`}><Icon name="fa-plus" className="text-xs" /></button>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-end justify-between gap-3 pt-4 border-t border-line">
            <span className="text-sm text-muted">Total · {saleUnits} {saleUnits === 1 ? 'item' : 'itens'}</span>
            <span className="text-3xl font-extrabold tracking-tight">{formatCurrency(saleTotal)}</span>
          </div>
          <div className="space-y-2">
            <button type="button" data-autofocus onClick={handleLaunchSale} disabled={saving} className={buttonClass('primary', 'lg')}>{saving ? 'Lançando…' : 'Confirmar venda'}</button>
            <button type="button" onClick={clearSale} disabled={saving} className={`${buttonClass('quiet')} w-full`}>Descartar venda</button>
          </div>
        </div>
      </Modal>

      <Modal open={openModal === 'item'} onClose={closeForm} title={editingItem ? 'Editar item' : 'Novo item'} description={editingItem?.name} keepOnOutsideClick>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Nome" error={errors.name?.message}>
            <input type="text" data-autofocus {...register('name')} placeholder="Ex.: Coca-Cola Lata 350ml" aria-invalid={!!errors.name} className={inputClass(!!errors.name)} />
          </Field>
          <Field label="Categoria" error={errors.category?.message}>
            <select {...register('category')} className={inputClass(!!errors.category)}>
              {STOCK_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Custo (R$)" error={errors.unitCost?.message}>
              <input type="number" step="0.01" inputMode="decimal" {...register('unitCost')} aria-invalid={!!errors.unitCost} className={inputClass(!!errors.unitCost)} />
            </Field>
            <Field label="Venda (R$)" error={errors.salePrice?.message}>
              <input type="number" step="0.01" inputMode="decimal" {...register('salePrice')} aria-invalid={!!errors.salePrice} className={inputClass(!!errors.salePrice)} />
            </Field>
          </div>
          <Field label="Quantidade inicial" error={errors.initialQty?.message}>
            <input type="number" step="1" inputMode="numeric" {...register('initialQty')} aria-invalid={!!errors.initialQty} className={inputClass(!!errors.initialQty)} />
          </Field>
          <div className="space-y-2 pt-2">
            <button type="submit" disabled={saving} className={buttonClass('primary', 'lg')}>{saving ? 'Salvando…' : editingItem ? 'Salvar alterações' : 'Cadastrar item'}</button>
            <button type="button" onClick={closeForm} className={`${buttonClass('quiet')} w-full`}>Cancelar</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!restock} onClose={() => setRestock(null)} title="Registrar entrada" description={restock && `${restock.item.name} · ${restock.item.currentStock} em estoque`} size="sm">
        <form onSubmit={(e) => { e.preventDefault(); handleRestock(); }} className="space-y-4">
          <Field label="Quantidade recebida">
            <input type="number" data-autofocus min={1} step={1} inputMode="numeric" value={restock?.qty ?? ''} onChange={(e) => setRestock((r) => r && { ...r, qty: e.target.value })} className={inputClass()} />
          </Field>
          <button type="submit" className={buttonClass('primary', 'lg')}>Registrar entrada</button>
        </form>
      </Modal>
    </div>
  );
}
