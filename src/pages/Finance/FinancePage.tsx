import { useState, useEffect, useMemo } from 'react';
import { NavLink } from 'react-router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Tabs } from '@base-ui/react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { financeService, type TransactionFilters } from '../../services/financeService';
import { type Transaction, type Category } from '../../types/finance';

export default function FinancePage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [balance, setBalance] = useState({ incomes: 0, expenses: 0, total: 0 });
  const { register, watch, reset: resetFilters } = useForm<TransactionFilters>({
    defaultValues: {
      type: 'all',
      startDate: '',
      endDate: ''
    }
  });

  const filters = watch();

  const fetchData = async () => {
    const [t, b, c] = await Promise.all([
      financeService.getTransactions(filters),
      financeService.getBalance(),
      financeService.getCategories()
    ]);
    setTransactions(t);
    setBalance(b);
    setCategories(c);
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

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8 bg-slate-50 min-h-screen font-sans">
      <header className="flex justify-between items-center border-b border-purple-100 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-purple-900 tracking-tight">Quasar - Financeiro</h1>
          <p className="text-slate-500 text-sm">Gestão financeira da Void Store</p>
        </div>
        <div className="flex items-center gap-4">
          <NavLink
            to="/finance/categories"
            className="bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-black px-4 py-2 rounded-lg transition-all border border-purple-200 uppercase tracking-wider flex items-center justify-center h-10"
          >
            Categorias
          </NavLink>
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
                  value="new"
                  className="flex-1 px-4 py-2.5 text-sm font-bold text-slate-500 data-[selected]:text-purple-700 data-[selected]:bg-white data-[selected]:shadow-sm rounded-xl transition-all cursor-pointer text-center"
                >
                  Nova Transação
                </Tabs.Tab>
              </Tabs.List>

              <Tabs.Panel value="history" className="p-0">
                {/* Filter Bar */}
                <div className="p-4 bg-purple-50/10 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Tipo</label>
                    <select
                      {...register('type')}
                      className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-300 transition-all"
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
                      className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-300 transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Fim</label>
                    <input
                      type="date"
                      {...register('endDate')}
                      className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-300 transition-all"
                    />
                  </div>
                </div>

                <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                  {transactions.length === 0 ? (
                    <div className="p-16 text-center">
                      <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-2xl text-purple-200">∅</span>
                      </div>
                      <p className="text-slate-400 text-sm font-medium">Nenhuma transação encontrada.</p>
                      <button
                        onClick={() => resetFilters()}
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
                            {t.type === 'income' ? '↓' : '↑'}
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

              <Tabs.Panel value="new" className="p-8">
                <TransactionForm categories={categories} onSave={async (data) => {
                  await financeService.addTransaction(data);
                  await fetchData();
                }} />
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

const transactionSchema = yup.object({
  description: yup.string().required('Descrição é obrigatória'),
  amount: yup.number()
    .transform((value) => (isNaN(value) ? undefined : value))
    .required('Valor é obrigatório')
    .positive('O valor deve ser maior que zero'),
  type: yup.string().oneOf(['income', 'expense']).required(),
  categoryId: yup.string().required('Selecione uma categoria'),
}).required();

function TransactionForm({ categories, onSave }: { categories: Category[], onSave: (data: Omit<Transaction, 'id' | 'date'>) => Promise<void> }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Omit<Transaction, 'id' | 'date'>>({
    resolver: yupResolver(transactionSchema),
    defaultValues: {
      description: '',
      type: 'income',
      categoryId: '',
    },
  });

  const onSubmit = async (data: Omit<Transaction, 'id' | 'date'>) => {
    await onSave(data);
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 max-w-md">
      <div className="space-y-1.5">
        <label className="text-xs font-black text-purple-900 uppercase tracking-wider">Transaction Description</label>
        <input
          type="text"
          {...register('description')}
          className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-medium ${errors.description ? 'border-rose-500' : 'border-slate-200'}`}
          placeholder="Ex: Booster Box Murders at Karlov Manor"
        />
        {errors.description && <p className="text-[10px] text-rose-500 font-bold uppercase">{errors.description.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-black text-purple-900 uppercase tracking-wider">Gross Amount</label>
          <input
            type="number"
            step="0.01"
            {...register('amount')}
            className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-bold tabular-nums ${errors.amount ? 'border-rose-500' : 'border-slate-200'}`}
            placeholder="0,00"
          />
          {errors.amount && <p className="text-[10px] text-rose-500 font-bold uppercase">{errors.amount.message}</p>}
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-black text-purple-900 uppercase tracking-wider">Direction</label>
          <select
            {...register('type')}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-bold"
          >
            <option value="income">Income (+)</option>
            <option value="expense">Expense (-)</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-black text-purple-900 uppercase tracking-wider">Category</label>
        <select
          {...register('categoryId')}
          className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-bold ${errors.categoryId ? 'border-rose-500' : 'border-slate-200'}`}
        >
          <option value="">Select a category...</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        {errors.categoryId && <p className="text-[10px] text-rose-500 font-bold uppercase">{errors.categoryId.message}</p>}
      </div>

      <button
        type="submit"
        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-black py-4 rounded-xl transition-all shadow-xl shadow-purple-100 active:scale-[0.97] text-sm uppercase tracking-widest mt-4"
      >
        Confirm Transaction
      </button>
    </form>
  );
}
