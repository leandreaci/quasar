import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { financeService } from '../../services/financeService';
import { type Category, type TransactionType } from '../../types/finance';

import { formatCurrencyInput, parseCurrencyString } from '../../utils/format';

const schema = yup.object({
  description: yup.string().required('Descrição é obrigatória'),
  amount: yup.string()
    .required('Valor é obrigatório')
    .test('positive-number', 'O valor deve ser maior que zero', (value) => {
      if (!value) return false;
      const parsed = parseCurrencyString(value);
      return parsed > 0;
    }),
  type: yup.string().oneOf(['income', 'expense']).required(),
  categoryId: yup.string().required('Selecione uma categoria'),
}).required();

interface TransactionFormData {
  description: string;
  amount: string;
  type: TransactionType;
  categoryId: string;
}

export default function NewTransactionPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<TransactionFormData>({
    resolver: yupResolver(schema) as any,
    defaultValues: {
      description: '',
      amount: '',
      type: 'income',
      categoryId: '',
    },
  });

  const selectedType = useWatch({ name: 'type', control }) ?? 'income';
  const selectedCategoryId = useWatch({ name: 'categoryId', control }) ?? '';

  useEffect(() => {
    financeService.getCategories().then(setCategories);
  }, []);

  const onSubmit = async (data: TransactionFormData) => {
    setLoading(true);
    try {
      await financeService.addTransaction({
        ...data,
        amount: parseCurrencyString(data.amount),
      });
      navigate('/finance');
    } catch (error) {
      console.error('Error saving transaction:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate(-1)}
          className="h-10 w-10 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-purple-600 hover:border-purple-200 transition-all shadow-sm"
        >
          <i className="fa-solid fa-arrow-left text-sm"></i>
        </button>
        <div>
          <h1 className="text-2xl font-black text-purple-950 tracking-tight">Novo Lançamento</h1>
          <p className="text-slate-500 text-sm font-medium">Registre uma nova movimentação no Quasar.</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-purple-900/5 overflow-hidden">
        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-purple-900 uppercase tracking-widest">Tipo de Fluxo</label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-50 rounded-2xl border border-slate-100">
                <label
                  className={`py-3 rounded-xl text-xs font-black transition-all text-center cursor-pointer flex items-center justify-center ${selectedType === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <input
                    type="radio"
                    value="income"
                    {...register('type')}
                    className={"sr-only"}
                  />
                  ENTRADA
                </label>
                <label
                  className={`py-3 rounded-xl text-xs font-black transition-all text-center cursor-pointer flex items-center justify-center ${selectedType === 'expense' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <input
                    type="radio"
                    value="expense"
                    className={"sr-only"}
                    {...register('type')}
                  />
                  SAÍDA
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-purple-900 uppercase tracking-widest">Valor Bruto (R$)</label>
              <input
                type="text"
                {...register('amount', {
                  onChange: (e) => {
                    const formatted = formatCurrencyInput(e.target.value);
                    e.target.value = formatted;
                  }
                })}
                className={`w-full px-4 py-4 bg-slate-50 border rounded-2xl focus:outline-none focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 transition-all text-lg font-black tabular-nums ${errors.amount ? 'border-rose-500' : 'border-slate-200'}`}
                placeholder="0,00"
              />
              {errors.amount && <p className="text-[10px] text-rose-500 font-bold uppercase">{errors.amount.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-purple-900 uppercase tracking-widest">Descrição do Lançamento</label>
            <input
              type="text"
              {...register('description')}
              className={`w-full px-4 py-4 bg-slate-50 border rounded-2xl focus:outline-none focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 transition-all text-sm font-bold ${errors.description ? 'border-rose-500' : 'border-slate-200'}`}
              placeholder="Ex: Venda de 4x Sheoldred, the Apocalypse"
            />
            {errors.description && <p className="text-[10px] text-rose-500 font-bold uppercase">{errors.description.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-purple-900 uppercase tracking-widest">Categoria</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {categories.map(c => (
                <label
                  key={c.id}
                  className={`p-4 rounded-2xl border-2 transition-all text-left flex flex-col gap-2 cursor-pointer ${selectedCategoryId === c.id ? 'border-purple-600 bg-purple-50/50' : 'border-slate-100 bg-white hover:border-purple-200'} ${errors.categoryId ? 'border-rose-200 bg-rose-50/20' : ''}`}
                >
                  <input
                    type="radio"
                    value={c.id}
                    {...register('categoryId')}
                    className="sr-only"
                  />
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: c.color }} />
                  <span className={`text-[10px] font-black uppercase tracking-tight ${selectedCategoryId === c.id ? 'text-purple-900' : 'text-slate-500'}`}>
                    {c.name}
                  </span>
                </label>
              ))}
            </div>
            {errors.categoryId && <p className="text-[10px] text-rose-500 font-bold uppercase">{errors.categoryId.message}</p>}
          </div>

          <div className="pt-6 border-t border-slate-100 flex gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex-1 py-4 px-6 rounded-2xl text-xs font-black text-slate-500 hover:bg-slate-50 transition-all uppercase tracking-widest"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-[2] bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-black py-4 px-6 rounded-2xl transition-all shadow-xl shadow-purple-200 active:scale-[0.98] text-xs uppercase tracking-widest"
            >
              {loading ? 'Processando...' : 'Confirmar Lançamento'}
            </button>
          </div>
        </form>
      </div>

      <div className="mt-8 bg-amber-50 border border-amber-100 p-6 rounded-3xl flex gap-4 items-start">
        <i className="fa-solid fa-lightbulb text-amber-500 text-lg mt-0.5"></i>
        <div>
          <h4 className="text-amber-900 font-bold text-sm mb-1">Dica Quasar</h4>
          <p className="text-amber-800/80 text-xs font-medium leading-relaxed">
            Mantenha as descrições claras para facilitar a conciliação bancária no final do dia. Para vendas da Liga Magic, inclua o número do pedido.
          </p>
        </div>
      </div>
    </div>
  );
}
