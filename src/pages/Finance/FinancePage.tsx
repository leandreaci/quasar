import { useState, useEffect, useMemo } from 'react';
import { NavLink } from 'react-router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Tabs } from '@base-ui/react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { financeService, type TransactionFilters } from '../../services/financeService';
import { type Transaction, type Category } from '../../types/finance';
import { formatCurrency } from '../../utils/format';
import { categorySchema } from '../../schemas/categorySchema';

export default function FinancePage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [balance, setBalance] = useState({ incomes: 0, expenses: 0, total: 0 });
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const handleSaveCategory = async (data: { name: string, color: string }) => {
    try {
      if (editingCategory) {
        await financeService.updateCategory(editingCategory.id, data);
        setEditingCategory(null);
      } else {
        await financeService.addCategory(data);
      }
      await fetchData();
    } catch (error) {
      console.error('Error saving category:', error);
    }
  };

  const { register, handleSubmit, reset: resetFilters } = useForm<TransactionFilters>({
    defaultValues: {
      type: 'all',
      startDate: '',
      endDate: ''
    }
  });

  const fetchData = async () => {
    const [t, b, c] = await Promise.all([
      financeService.getTransactions(),
      financeService.getBalance(),
      financeService.getCategories()
    ]);
    setTransactions(t);
    setBalance(b);
    setCategories(c);
  };

  const onApplyFilters = async (data: TransactionFilters) => {
    try {
      const t = await financeService.getTransactions(data);
      setTransactions(t);
    } catch (error) {
      console.error('Error applying filters:', error);
    }
  };

  const handleClearFilters = async () => {
    resetFilters();
    try {
      const t = await financeService.getTransactions({
        type: 'all',
        startDate: '',
        endDate: ''
      });
      setTransactions(t);
    } catch (error) {
      console.error('Error clearing filters:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const chartData = useMemo(() => {
    const data: Record<string, { name: string, value: number, color: string }> = {};

    transactions.forEach(t => {
      const category = categories.find(c => c.id === t.categoryId);
      if (!category) return;

      if (!data[t.categoryId]) {
        data[t.categoryId] = { name: category.name, value: 0, color: category.color };
      }
      data[t.categoryId].value += t.amount;
    });

    return Object.values(data);
  }, [transactions, categories]);



  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8 bg-slate-50 min-h-screen font-sans">
      <header className="flex justify-between items-center border-b border-purple-100 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-purple-900 tracking-tight">Quasar - Financeiro</h1>
          <p className="text-slate-500 text-sm">Gestão financeira da Void Store</p>
        </div>
        <div className="flex items-center gap-4">
          <NavLink
            to="/finance/new"
            className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-black px-4 py-2 rounded-lg transition-all shadow-lg shadow-purple-100 uppercase tracking-wider flex items-center justify-center h-10"
          >
            Novo Lançamento
          </NavLink>
          <div className="h-12 w-12 bg-white rounded-xl overflow-hidden flex items-center justify-center shadow-lg shadow-purple-200 border border-purple-100">
            <img
              src="https://repositorio.sbrauble.com/arquivos/up/ecom/logo/6977a2a398386-4dhz8-jldw4-2230066046977a2a39838e.jpg"
              alt="Void Logo"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </header>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card title="Saldo Total" value={formatCurrency(balance.total)} color="text-purple-900" bgColor="bg-purple-50" borderColor="border-purple-200" />
        <Card title="Entradas" value={formatCurrency(balance.incomes)} color="text-emerald-600" bgColor="bg-white" borderColor="border-slate-200" />
        <Card title="Saídas" value={formatCurrency(balance.expenses)} color="text-rose-600" bgColor="bg-white" borderColor="border-slate-200" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content (History & Form) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <Tabs.Root defaultValue="history" className="flex flex-col">
              <Tabs.List className="flex border-b border-slate-200 bg-purple-50/30 p-1.5">
                <Tabs.Tab
                  value="history"
                  className="flex-1 px-4 py-2.5 text-sm font-bold text-slate-500 data-[selected]:text-purple-700 data-[selected]:bg-white data-[selected]:shadow-sm rounded-xl transition-all cursor-pointer text-center"
                >
                  Histórico
                </Tabs.Tab>
                <Tabs.Tab
                  value="categories"
                  className="flex-1 px-4 py-2.5 text-sm font-bold text-slate-500 data-[selected]:text-purple-700 data-[selected]:bg-white data-[selected]:shadow-sm rounded-xl transition-all cursor-pointer text-center"
                >
                  Categorias
                </Tabs.Tab>
              </Tabs.List>

              <Tabs.Panel value="history" className="p-0">
                {/* Filter Bar */}
                <form 
                  onSubmit={handleSubmit(onApplyFilters)}
                  className="p-4 bg-purple-50/10 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-4 items-end gap-4"
                >
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Tipo</label>
                    <select
                      {...register('type')}
                      className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-300 transition-all h-10"
                    >
                      <option value="all">Todos os Lançamentos</option>
                      <option value="income">Entradas</option>
                      <option value="expense">Saídas</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Início</label>
                    <input
                      type="date"
                      {...register('startDate')}
                      onKeyDown={(e) => e.preventDefault()}
                      onClick={(e) => e.currentTarget.showPicker?.()}
                      className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-300 transition-all cursor-pointer h-10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Fim</label>
                    <input
                      type="date"
                      {...register('endDate')}
                      onKeyDown={(e) => e.preventDefault()}
                      onClick={(e) => e.currentTarget.showPicker?.()}
                      className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-300 transition-all cursor-pointer h-10"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-black rounded-xl transition-all shadow-md shadow-purple-100 text-xs uppercase tracking-wider h-10 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <i className="fa-solid fa-filter"></i>
                      Filtrar
                    </button>
                    <button
                      type="button"
                      onClick={handleClearFilters}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-3.5 rounded-xl transition-all text-xs h-10 cursor-pointer flex items-center justify-center"
                      title="Limpar filtros"
                    >
                      <i className="fa-solid fa-rotate-left"></i>
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                  {transactions.length === 0 ? (
                    <div className="p-16 text-center">
                      <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i className="fa-solid fa-folder-open text-purple-200 text-xl"></i>
                      </div>
                      <p className="text-slate-400 text-sm font-medium">Nenhuma transação encontrada.</p>
                      <button
                        onClick={handleClearFilters}
                        className="mt-3 text-purple-600 text-xs font-bold hover:text-purple-700 transition-colors"
                      >
                        Limpar todos os filtros
                      </button>
                    </div>
                  ) : (
                    transactions.map((t) => (
                      <div key={t.id} className="p-5 flex justify-between items-center hover:bg-purple-50/30 transition-colors group">
                        <div className="flex gap-4 items-center">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg shadow-sm ${t.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                            {t.type === 'income' ? <i className="fa-solid fa-arrow-down text-sm"></i> : <i className="fa-solid fa-arrow-up text-sm"></i>}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 text-sm group-hover:text-purple-900 transition-colors">{t.description}</p>
                            <p className="text-[11px] text-slate-400 font-medium">
                              {categories.find(c => c.id === t.categoryId)?.name} • {new Date(t.date).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                        </div>
                        <p className={`font-black text-sm tabular-nums ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {t.type === 'income' ? '+' : '-'} {formatCurrency(t.amount)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </Tabs.Panel>

              <Tabs.Panel value="categories" className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in duration-300">
                  {/* Category Form */}
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-black text-purple-950 uppercase tracking-wider mb-1">
                        {editingCategory ? 'Editar Categoria' : 'Nova Categoria'}
                      </h3>
                      <p className="text-slate-400 text-xs font-medium">
                        {editingCategory 
                          ? 'Altere os dados da categoria selecionada.' 
                          : 'Adicione um novo grupo para organizar seus lançamentos.'}
                      </p>
                    </div>
                    <CategoryForm 
                      onSave={handleSaveCategory}
                      editingCategory={editingCategory}
                      onCancelEdit={() => setEditingCategory(null)}
                    />
                  </div>

                  {/* Categories List */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-black text-purple-900 uppercase tracking-widest">Lista de Categorias</h3>
                    <div className="divide-y divide-slate-100 max-h-[300px] overflow-y-auto pr-2">
                      {categories.map(c => (
                        <div key={c.id} className="py-3 flex items-center justify-between group hover:bg-purple-50/10 transition-all rounded-lg px-2">
                          <div className="flex items-center gap-3">
                            <div className="h-4 w-4 rounded-full shadow-sm border border-slate-200/50" style={{ backgroundColor: c.color }} />
                            <span className="font-bold text-slate-800 text-xs">{c.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setEditingCategory(c)}
                              className="h-6 w-6 flex items-center justify-center rounded bg-purple-50 hover:bg-purple-100 text-purple-700 hover:scale-105 transition-all cursor-pointer border border-purple-100 text-xs"
                              title="Editar Categoria"
                            >
                              <i className="fa-solid fa-pencil text-[10px]"></i>
                            </button>
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-0.5 rounded">
                              ID: {c.id}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Tabs.Panel>

            </Tabs.Root>
          </div>
        </div>

        {/* Sidebar (Chart) */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit">
            <h3 className="text-[11px] font-black text-purple-900 mb-6 uppercase tracking-widest">Category Analysis</h3>
            <div className="h-64 w-full">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={90}
                      paddingAngle={8}
                      dataKey="value"
                      stroke="none"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      formatter={(value: any) => formatCurrency(Number(value))}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px', fontWeight: 'bold' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '11px', fontWeight: 'bold' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400 text-xs text-center italic">
                  Not enough data for analysis.
                </div>
              )}
            </div>
          </div>

          <div className="bg-purple-600 p-8 rounded-2xl text-white shadow-xl shadow-purple-200 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-purple-500 rounded-full opacity-50 transition-transform group-hover:scale-125"></div>
            <h4 className="font-black text-lg mb-2 relative z-10">Quasar Insights</h4>
            <p className="text-purple-100 text-xs leading-relaxed relative z-10 font-medium">
              Use the category chart to identify which Magic products have the highest profit margins this month.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Card({ title, value, color, bgColor, borderColor }: { title: string, value: string, color: string, bgColor: string, borderColor: string }) {
  return (
    <div className={`${bgColor} p-6 rounded-2xl border ${borderColor} shadow-sm space-y-2 transition-all hover:shadow-md`}>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
      <p className={`text-2xl font-black ${color} tracking-tight`}>{value}</p>
    </div>
  );
}



const PRESET_COLORS = [
  '#9333ea', // Purple
  '#2563eb', // Blue
  '#059669', // Emerald
  '#e11d48', // Rose
  '#d97706', // Amber
  '#4f46e5', // Indigo
  '#db2777', // Pink
  '#0d9488', // Teal
  '#4b5563', // Gray
];



function CategoryForm({ onSave, editingCategory, onCancelEdit }: { onSave: (data: { name: string, color: string }) => Promise<void>, editingCategory: Category | null, onCancelEdit?: () => void }) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<{ name: string, color: string }>({
    resolver: yupResolver(categorySchema),
    defaultValues: {
      name: '',
      color: '#9333ea',
    },
  });

  const selectedColor = watch('color');

  useEffect(() => {
    if (editingCategory) {
      reset({ name: editingCategory.name, color: editingCategory.color });
    } else {
      reset({ name: '', color: '#9333ea' });
    }
  }, [editingCategory]);

  const onSubmit = async (data: { name: string, color: string }) => {
    await onSave(data);
    reset({ name: '', color: '#9333ea' });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-xs font-black text-purple-900 uppercase tracking-wider">Nome da Categoria</label>
        <input
          type="text"
          {...register('name')}
          placeholder="Ex: Suplementos"
          className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-bold ${errors.name ? 'border-rose-500' : 'border-slate-200'}`}
        />
        {errors.name && <p className="text-[10px] text-rose-500 font-bold uppercase">{errors.name.message}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-xs font-black text-purple-900 uppercase tracking-wider">Selecione uma Cor</label>
        <div className="grid grid-cols-5 gap-2">
          {PRESET_COLORS.map(color => (
            <button
              key={color}
              type="button"
              onClick={() => setValue('color', color, { shouldValidate: true })}
              className={`h-7 w-7 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center ${selectedColor === color ? 'border-purple-900 scale-110 shadow' : 'border-transparent hover:scale-105'}`}
              style={{ backgroundColor: color }}
              title={color}
            >
              {selectedColor === color && (
                <span className="text-white text-[9px] font-bold">✓</span>
              )}
            </button>
          ))}
          
          <label 
            className={`h-7 w-7 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center relative ${!PRESET_COLORS.includes(selectedColor) ? 'border-purple-900 scale-110 shadow' : 'border-slate-200 hover:scale-105'}`}
            style={{ backgroundColor: !PRESET_COLORS.includes(selectedColor) ? selectedColor : '#ffffff' }}
            title="Cor personalizada"
          >
            <i className={`fa-solid fa-palette text-xs ${!PRESET_COLORS.includes(selectedColor) ? 'text-white' : 'text-slate-400'}`}></i>
            <input
              type="color"
              className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
              value={selectedColor}
              onChange={(e) => setValue('color', e.target.value, { shouldValidate: true })}
            />
          </label>
        </div>
        <input type="hidden" {...register('color')} />
        {errors.color && <p className="text-[10px] text-rose-500 font-bold uppercase">{errors.color.message}</p>}
      </div>

      <div className="pt-2 space-y-2">
        <button
          type="submit"
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-black py-3 rounded-xl transition-all shadow-xl shadow-purple-100 active:scale-[0.98] text-xs uppercase tracking-widest cursor-pointer"
        >
          {editingCategory ? 'Salvar Alterações' : 'Cadastrar Categoria'}
        </button>
        {editingCategory && onCancelEdit && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 rounded-xl transition-all text-xs uppercase tracking-widest cursor-pointer text-center"
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
