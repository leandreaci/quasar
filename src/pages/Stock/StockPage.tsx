import { useState, useEffect, useCallback, useMemo } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { stockService } from '../../services/stockService';
import { formatCurrency } from '../../utils/format';
import { STOCK_CATEGORIES, type StockCategory, type StockItemWithMetrics, type StockMovementType } from '../../types/stock';

const schema = yup.object({
  name: yup.string().required('Nome é obrigatório').min(3, 'Mínimo de 3 caracteres'),
  category: yup.string().oneOf(STOCK_CATEGORIES, 'Selecione a categoria').required('Categoria é obrigatória'),
  unitCost: yup.number().typeError('Informe um valor').min(0, 'Valor inválido').required('Custo é obrigatório'),
  salePrice: yup.number().typeError('Informe um valor').min(0, 'Valor inválido').required('Preço é obrigatório'),
  initialQty: yup.number().typeError('Informe um número').integer('Use números inteiros').min(0, 'Valor inválido').required(),
}).required();

interface StockFormData {
  name: string;
  category: StockCategory;
  unitCost: number;
  salePrice: number;
  initialQty: number;
}

const inputClass = (hasError?: boolean) =>
  `w-full px-4 py-3 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-bold ${hasError ? 'border-rose-500' : 'border-slate-200'}`;

const LOW_STOCK_THRESHOLD = 5;

const ErrorMsg = ({ message }: { message?: string }) => message ? (
  <p className="text-[10px] text-rose-500 font-bold uppercase flex items-center gap-1 mt-1">
    <i className="fa-solid fa-triangle-exclamation"></i>
    {message}
  </p>
) : null;

export default function StockPage() {
  const [items, setItems] = useState<StockItemWithMetrics[]>([]);
  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);
  const [editingItem, setEditingItem] = useState<StockItemWithMetrics | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | StockCategory>('all');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [movement, setMovement] = useState<{ item: StockItemWithMetrics; type: StockMovementType; qty: string } | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<StockFormData>({
    resolver: yupResolver(schema) as unknown as Resolver<StockFormData>,
    defaultValues: { name: '', category: 'Bebidas', unitCost: 0, salePrice: 0, initialQty: 0 },
  });

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    let active = true;
    stockService.getItems()
      .then((data) => active && setItems(data))
      .catch((e) => {
        console.error('Error fetching stock:', e);
        showToast('Erro ao carregar estoque.', 'error');
      })
      .finally(() => active && setFetching(false));
    return () => { active = false; };
  }, [refreshTrigger, showToast]);

  const filteredItems = useMemo(() => items.filter((i) =>
    i.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (categoryFilter === 'all' || i.category === categoryFilter)
  ), [items, searchTerm, categoryFilter]);

  const totals = useMemo(() => {
    const stockValue = items.reduce((acc, i) => acc + i.stockValue, 0);
    const units = items.reduce((acc, i) => acc + i.currentStock, 0);
    const avgMargin = items.length ? items.reduce((acc, i) => acc + i.marginPercent, 0) / items.length : 0;
    const lowStock = items.filter((i) => i.currentStock <= LOW_STOCK_THRESHOLD).length;
    return { stockValue, units, avgMargin, lowStock };
  }, [items]);

  const handleEditClick = (item: StockItemWithMetrics) => {
    setEditingItem(item);
    reset({ name: item.name, category: item.category, unitCost: item.unitCost, salePrice: item.salePrice, initialQty: item.initialQty });
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
    reset({ name: '', category: 'Bebidas', unitCost: 0, salePrice: 0, initialQty: 0 });
  };

  const onSubmit = async (data: StockFormData) => {
    setLoading(true);
    try {
      if (editingItem) {
        await stockService.updateItem(editingItem.id, data);
        showToast('Item atualizado com sucesso!');
      } else {
        await stockService.createItem({ ...data, entriesQty: 0, exitsQty: 0 });
        showToast('Item cadastrado com sucesso!');
      }
      handleCancelEdit();
      setRefreshTrigger((t) => t + 1);
    } catch (e) {
      console.error(e);
      showToast('Erro ao salvar item.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await stockService.deleteItem(id);
      showToast('Item excluído.');
      if (editingItem?.id === id) handleCancelEdit();
      setRefreshTrigger((t) => t + 1);
    } catch {
      showToast('Erro ao excluir item.', 'error');
    } finally {
      setShowDeleteConfirm(null);
    }
  };

  const handleMovement = async () => {
    if (!movement) return;
    const qty = parseInt(movement.qty, 10);
    if (!qty || qty <= 0) {
      showToast('Informe uma quantidade válida.', 'error');
      return;
    }
    try {
      await stockService.registerMovement(movement.item.id, movement.type, qty);
      showToast(movement.type === 'entry' ? 'Entrada registrada!' : 'Saída registrada!');
      setMovement(null);
      setRefreshTrigger((t) => t + 1);
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Erro ao registrar movimentação.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl shadow-xl text-sm font-bold text-white flex items-center gap-2 ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`}>
          <i className={`fa-solid ${toast.type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}`}></i>
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-purple-950">Estoque Conveniência</h2>
        <p className="text-slate-400 text-sm font-medium">Gerencie refrigerantes, energéticos, shields, pastas e suplementos.</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Valor em Estoque (Custo)', value: formatCurrency(totals.stockValue), icon: 'fa-sack-dollar', color: 'text-purple-600 bg-purple-50' },
          { label: 'Unidades em Estoque', value: totals.units.toString(), icon: 'fa-boxes-stacked', color: 'text-sky-600 bg-sky-50' },
          { label: 'Margem Média', value: `${(totals.avgMargin * 100).toFixed(1)}%`, icon: 'fa-percent', color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Estoque Baixo', value: totals.lowStock.toString(), icon: 'fa-triangle-exclamation', color: 'text-amber-600 bg-amber-50' },
        ].map((card) => (
          <div key={card.label} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${card.color}`}>
              <i className={`fa-solid ${card.icon}`}></i>
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{card.label}</p>
              <p className="text-xl font-black text-purple-950">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Table */}
        <div className="lg:col-span-3 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar item..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-sm font-bold"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | StockCategory)}
              className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-purple-500/20"
            >
              <option value="all">Todas categorias</option>
              {STOCK_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-[10px] font-black text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="text-left px-4 py-3">Item</th>
                  <th className="text-right px-3 py-3">Custo</th>
                  <th className="text-right px-3 py-3">Venda</th>
                  <th className="text-right px-3 py-3">Margem</th>
                  <th className="text-center px-3 py-3">Inicial</th>
                  <th className="text-center px-3 py-3">Entradas</th>
                  <th className="text-center px-3 py-3">Saídas</th>
                  <th className="text-center px-3 py-3">Atual</th>
                  <th className="text-right px-3 py-3">Valor Estoque</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fetching ? (
                  <tr><td colSpan={10} className="text-center py-10 text-slate-400 font-bold">Carregando...</td></tr>
                ) : filteredItems.length === 0 ? (
                  <tr><td colSpan={10} className="text-center py-10 text-slate-400 font-bold">Nenhum item encontrado.</td></tr>
                ) : filteredItems.map((item) => (
                  <tr key={item.id} className={`hover:bg-slate-50/60 ${editingItem?.id === item.id ? 'bg-amber-50/50' : ''}`}>
                    <td className="px-4 py-3">
                      <p className="font-bold text-purple-950">{item.name}</p>
                      <span className="text-[10px] font-black uppercase text-purple-500 bg-purple-50 px-2 py-0.5 rounded-full">{item.category}</span>
                    </td>
                    <td className="px-3 py-3 text-right font-medium text-slate-600">{formatCurrency(item.unitCost)}</td>
                    <td className="px-3 py-3 text-right font-bold text-slate-800">{formatCurrency(item.salePrice)}</td>
                    <td className="px-3 py-3 text-right">
                      <p className="font-bold text-emerald-600">{formatCurrency(item.grossMargin)}</p>
                      <p className="text-[10px] font-black text-slate-400">{(item.marginPercent * 100).toFixed(1)}%</p>
                    </td>
                    <td className="px-3 py-3 text-center text-slate-600">{item.initialQty}</td>
                    <td className="px-3 py-3 text-center text-emerald-600 font-bold">+{item.entriesQty}</td>
                    <td className="px-3 py-3 text-center text-rose-500 font-bold">-{item.exitsQty}</td>
                    <td className="px-3 py-3 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-black ${item.currentStock <= LOW_STOCK_THRESHOLD ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'}`}>
                        {item.currentStock}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right font-bold text-purple-950">{formatCurrency(item.stockValue)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {showDeleteConfirm === item.id ? (
                          <>
                            <button onClick={() => handleDelete(item.id)} className="px-2 py-1 text-[10px] font-black uppercase bg-rose-500 text-white rounded-lg cursor-pointer">Confirmar</button>
                            <button onClick={() => setShowDeleteConfirm(null)} className="px-2 py-1 text-[10px] font-black uppercase bg-slate-100 text-slate-600 rounded-lg cursor-pointer">Não</button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => setMovement({ item, type: 'entry', qty: '' })} title="Registrar entrada" className="h-8 w-8 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer"><i className="fa-solid fa-arrow-down"></i></button>
                            <button onClick={() => setMovement({ item, type: 'exit', qty: '' })} title="Registrar saída" className="h-8 w-8 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"><i className="fa-solid fa-arrow-up"></i></button>
                            <button onClick={() => handleEditClick(item)} title="Editar" className="h-8 w-8 rounded-lg text-amber-500 hover:bg-amber-50 cursor-pointer"><i className="fa-solid fa-pen"></i></button>
                            <button onClick={() => setShowDeleteConfirm(item.id)} title="Excluir" className="h-8 w-8 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 cursor-pointer"><i className="fa-solid fa-trash"></i></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create / Edit Sidebar Card */}
        <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-slate-200 shadow-xl shadow-purple-900/5 h-fit space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${editingItem ? 'bg-amber-500 animate-pulse' : 'bg-purple-600'}`}></span>
              <h3 className="text-sm font-black text-purple-950 uppercase tracking-wider">
                {editingItem ? 'Editar Item' : 'Cadastrar Item'}
              </h3>
            </div>
            <p className="text-slate-400 text-xs font-medium mt-1">
              {editingItem ? `Atualizando ${editingItem.name}` : 'Adicione um novo produto à conveniência.'}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-black text-purple-900 uppercase tracking-wider">Item</label>
              <input type="text" {...register('name')} placeholder="Ex: Coca-Cola Lata 350ml" className={inputClass(!!errors.name)} />
              <ErrorMsg message={errors.name?.message} />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-purple-900 uppercase tracking-wider">Categoria</label>
              <select {...register('category')} className={inputClass(!!errors.category)}>
                {STOCK_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <ErrorMsg message={errors.category?.message} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-black text-purple-900 uppercase tracking-wider">Custo (R$)</label>
                <input type="number" step="0.01" {...register('unitCost')} className={inputClass(!!errors.unitCost)} />
                <ErrorMsg message={errors.unitCost?.message} />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-black text-purple-900 uppercase tracking-wider">Venda (R$)</label>
                <input type="number" step="0.01" {...register('salePrice')} className={inputClass(!!errors.salePrice)} />
                <ErrorMsg message={errors.salePrice?.message} />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-purple-900 uppercase tracking-wider">Qtd Inicial</label>
              <input type="number" step="1" {...register('initialQty')} className={inputClass(!!errors.initialQty)} />
              <ErrorMsg message={errors.initialQty?.message} />
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="submit"
                disabled={loading}
                className={`w-full font-black py-3.5 rounded-xl transition-all shadow-xl active:scale-[0.98] text-xs uppercase tracking-widest cursor-pointer flex items-center justify-center gap-2 text-white ${editingItem ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-100' : 'bg-purple-600 hover:bg-purple-700 shadow-purple-100'}`}
              >
                <i className={`fa-solid ${editingItem ? 'fa-floppy-disk' : 'fa-plus'} text-xs`}></i>
                {loading ? 'Salvando...' : editingItem ? 'Salvar Alterações' : 'Cadastrar Item'}
              </button>
              {editingItem && (
                <button type="button" onClick={handleCancelEdit} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-black py-3.5 rounded-xl text-xs uppercase tracking-widest cursor-pointer flex items-center justify-center gap-2 border border-slate-300">
                  <i className="fa-solid fa-xmark text-xs"></i>
                  Cancelar Edição
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Movement modal */}
      {movement && (
        <div className="fixed inset-0 z-40 bg-purple-950/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setMovement(null)}>
          <div role="dialog" aria-modal="true" className="bg-white rounded-3xl p-6 w-full max-w-sm space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div>
              <h3 className="text-sm font-black text-purple-950 uppercase tracking-wider">
                {movement.type === 'entry' ? 'Registrar Entrada' : 'Registrar Saída'}
              </h3>
              <p className="text-slate-400 text-xs font-medium mt-1">{movement.item.name} — atual: {movement.item.currentStock}</p>
            </div>
            <input
              type="number"
              min={1}
              autoFocus
              value={movement.qty}
              onChange={(e) => setMovement({ ...movement, qty: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && handleMovement()}
              placeholder="Quantidade"
              className={inputClass()}
            />
            <div className="flex gap-2">
              <button onClick={() => setMovement(null)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black py-3 rounded-xl text-xs uppercase cursor-pointer">Cancelar</button>
              <button onClick={handleMovement} className={`flex-1 text-white font-black py-3 rounded-xl text-xs uppercase cursor-pointer ${movement.type === 'entry' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-rose-500 hover:bg-rose-600'}`}>Confirmar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
