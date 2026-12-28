import { useEffect, useMemo, useState } from 'react';
import { reportService } from '../../services/reportService';
import type { CashFlow } from '../../types/report';
import { formatCurrency } from '../../utils/format';
import { EmptyState, ListSkeleton, LoadError, PageHeader, Stat, Stats } from '../../components/ui';
import CashFlowCharts from './CashFlowCharts';
import CategoryTotals from './CategoryTotals';
import { plain, pointLabel, signedCurrency, signedPlain } from './cashFlowFormat';
import PeriodFilter from './PeriodFilter';
import { periodError, presetPeriod, type Period } from './period';

const PRESETS = ['month', 'lastMonth', 'year'] as const;

export default function CashFlowPage() {
  const [period, setPeriod] = useState(() => presetPeriod('month'));
  const [report, setReport] = useState<CashFlow | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const { from, to } = period;
  const error = periodError(period, { years: 5 });
  // O relatório na tela ainda é o do período anterior enquanto o novo não chega.
  const current = report?.from === from && report.to === to;

  useEffect(() => {
    if (error) return;
    let active = true;
    reportService.getCashFlow(from, to)
      .then((data) => {
        if (!active) return;
        setReport(data);
        setFailed(false);
      })
      .catch((e) => {
        console.error('Error loading cash flow:', e);
        if (active) setFailed(true);
      });
    return () => { active = false; };
  }, [from, to, error, reloadKey]);

  const changePeriod = (next: Period) => {
    setFailed(false);
    setPeriod(next);
  };

  const amount = (value?: number) => (current && !failed && value !== undefined ? formatCurrency(value) : '—');
  const movements = useMemo(() => report?.points.filter((p) => p.incomes || p.expenses).reverse() ?? [], [report]);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <PageHeader title="Fluxo de caixa" back={{ to: '/relatorios', label: 'Voltar para Relatórios' }} description="Quanto entrou, quanto saiu e como o saldo mudou no período." />

      <PeriodFilter period={period} presets={PRESETS} error={error} onChange={changePeriod} />

      <Stats>
        <Stat label="Saldo no início">{amount(report?.openingBalance)}</Stat>
        <Stat label="Entradas" className="text-emerald-300">{amount(report?.incomes)}</Stat>
        <Stat label="Saídas" className="text-rose-300">{amount(report?.expenses)}</Stat>
        <Stat label="Saldo no fim" className={current && !failed && report.closingBalance < 0 ? 'text-rose-300' : ''}>{amount(report?.closingBalance)}</Stat>
      </Stats>

      {failed && !error && (
        <LoadError message="Não foi possível carregar o relatório." onRetry={() => { setFailed(false); setReloadKey((k) => k + 1); }} />
      )}
      {!report && !failed && !error && <ListSkeleton rows={6} label="Carregando relatório" />}
      {report && !failed && (
        <div aria-busy={!current} className={`space-y-12 transition-opacity ${current ? '' : 'opacity-50'}`}>
          {movements.length === 0 ? (
            <EmptyState title="Nenhum lançamento nesse período.">Escolha outro período para ver o fluxo do caixa.</EmptyState>
          ) : (
            <>
              <CashFlowCharts key={`${report.from}/${report.to}`} report={report} />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-10">
                <CategoryTotals
                  id="income-categories"
                  title="De onde veio"
                  empty="Nenhuma entrada no período."
                  rows={report.categories.filter((c) => c.type === 'income')}
                  total={report.incomes}
                  barClass="bg-emerald-500"
                />
                <CategoryTotals
                  id="expense-categories"
                  title="Para onde foi"
                  empty="Nenhuma saída no período."
                  rows={report.categories.filter((c) => c.type === 'expense')}
                  total={report.expenses}
                  barClass="bg-rose-600"
                />
              </div>

              <section aria-labelledby="table-title">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 mb-3">
                  <h2 id="table-title" className="text-lg font-bold">{report.groupedBy === 'day' ? 'Dias com movimento' : 'Meses com movimento'}</h2>
                  <p className="text-sm text-muted">Resultado do período: <span className="font-semibold text-fg">{signedCurrency(report.incomes - report.expenses)}</span></p>
                </div>
                <table className="w-full border-y border-line text-xs sm:text-sm">
                  <caption className="sr-only">Valores em reais, do mais recente para o mais antigo</caption>
                  <thead>
                    <tr className="text-xs text-muted text-right">
                      <th scope="col" className="py-2.5 text-left font-semibold">{report.groupedBy === 'day' ? 'Dia' : 'Mês'}</th>
                      <th scope="col" className="py-2.5 pl-2 font-semibold">Entradas</th>
                      <th scope="col" className="py-2.5 pl-2 font-semibold">Saídas</th>
                      <th scope="col" className="py-2.5 pl-2 font-semibold hidden md:table-cell">Resultado</th>
                      <th scope="col" className="py-2.5 pl-2 font-semibold">Saldo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line-soft border-t border-line">
                    {movements.map((p) => (
                      <tr key={p.date} className="text-right">
                        <th scope="row" className="py-3 text-left font-semibold whitespace-nowrap">{pointLabel(p.date)}</th>
                        <td className={`py-3 pl-2 ${p.incomes ? 'text-emerald-300' : 'text-faint'}`}>{p.incomes ? plain.format(p.incomes) : '—'}</td>
                        <td className={`py-3 pl-2 ${p.expenses ? 'text-rose-300' : 'text-faint'}`}>{p.expenses ? plain.format(p.expenses) : '—'}</td>
                        <td className="py-3 pl-2 hidden md:table-cell">{signedPlain(p.incomes - p.expenses)}</td>
                        <td className="py-3 pl-2 font-semibold">{plain.format(p.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </>
          )}
        </div>
      )}
    </div>
  );
}
