import { useState, useEffect } from 'react';
import { financeService } from '../../services/financeService';
import { type Transaction } from '../../types/finance';

export default function DashboardPage() {
  const [balance, setBalance] = useState({ incomes: 0, expenses: 0, total: 0 });
  const [recent, setRecent] = useState<Transaction[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const [b, trans] = await Promise.all([
        financeService.getBalance(),
        financeService.getTransactions()
      ]);
      setBalance(b);
      setRecent(trans.slice(0, 5));
    };
    fetchData();
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col gap-1">
        <h2 className="text-3xl font-black text-purple-950 tracking-tight">Bem-vindo ao Quasar</h2>
        <p className="text-slate-500 font-medium">Gestão inteligente para a Void Store.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Saldo em Caixa" value={formatCurrency(balance.total)} icon={<i className="fa-solid fa-wallet text-purple-600"></i>} color="text-purple-600" />
        <StatCard title="Vendas do Mês" value={formatCurrency(balance.incomes)} icon={<i className="fa-solid fa-chart-line text-emerald-600"></i>} color="text-emerald-600" />
        <StatCard title="Novos Pedidos" value="24" icon={<i className="fa-solid fa-box text-blue-600"></i>} color="text-blue-600" />
        <StatCard title="Jogadores Ativos" value="156" icon={<i className="fa-solid fa-gamepad text-orange-600"></i>} color="text-orange-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-black text-purple-900 uppercase tracking-widest text-xs">Atividade Recente</h3>
            <button className="text-purple-600 font-bold text-xs hover:underline">Ver Tudo</button>
          </div>
          <div className="space-y-4">
            {recent.map(t => (
              <div key={t.id} className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-xl transition-colors">
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${t.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                  {t.type === 'income' ? <i className="fa-solid fa-arrow-down text-sm"></i> : <i className="fa-solid fa-arrow-up text-sm"></i>}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-800">{t.description}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">{new Date(t.date).toLocaleDateString('pt-BR')}</p>
                </div>
                <p className={`text-sm font-black ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {t.type === 'income' ? '+' : '-'} {formatCurrency(t.amount)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-purple-900 p-8 rounded-3xl text-white relative overflow-hidden shadow-2xl">
          <div className="relative z-10 h-full flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-black mb-2 uppercase tracking-widest text-purple-300">Quasar Insights</h3>
              <h3 className="text-2xl font-black mb-4 leading-tight">Pronto para o próximo torneio?</h3>
              <p className="text-purple-200 text-sm font-medium mb-6">Faltam apenas 3 dias para o FNM. Certifique-se de que o estoque de boosters está em dia.</p>
            </div>
            <div className="flex gap-3">
              <button className="bg-white text-purple-900 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-purple-50 transition-colors">
                Ver Torneios
              </button>
              <button className="bg-purple-800 text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-purple-700 transition-colors border border-purple-700">
                Checar Estoque
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }: { title: string, value: string, icon: React.ReactNode, color: string }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <span className="text-xl">{icon}</span>
        <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full">+12%</span>
      </div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
      <p className={`text-xl font-black ${color} tracking-tight`}>{value}</p>
    </div>
  );
}
