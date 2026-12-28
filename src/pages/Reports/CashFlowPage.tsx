import { useEffect, useMemo, useState } from 'react';
import { reportService } from '../../services/reportService';
import type { CashFlow } from '../../types/report';
import { formatCurrency, localDay } from '../../utils/format';
import { EmptyState, ListSkeleton, LoadError, PageHeader, Segmented, Stat, Stats } from '../../components/ui';
import { inputClass } from '../../components/ui/styles';
import CashFlowCharts from './CashFlowCharts';
import CategoryTotals from './CategoryTotals';
import { plain, pointLabel, signedCurrency, signedPlain } from './cashFlowFormat';

type Preset = 'month' | 'lastMonth' | 'year';

const PRESET_OPTIONS = [
  { value: 'month', label: 'Este mês' },
  { value: 'lastMonth', label: 'Mês passado' },
  { value: 'year', label: 'Este ano' },
] as const;

const presetPeriods = (): Record<Preset, { from: string; to: string }> => {
  const now = new Date();
  const [year, month] = [now.getFullYear(), now.getMonth()];
  return {
    month: { from: localDay(new Date(year, month, 1)), to: localDay(now) },
    lastMonth: { from: localDay(new Date(year, month - 1, 1)), to: localDay(new Date(year, month, 0)) },
    year: { from: localDay(new Date(year, 0, 1)), to: localDay(now) },
  };
};

const MAX_YEARS = 5;

/** Mesmas regras da API. Enquanto o ano é digitado, o campo passa por datas como 0002-01-01. */
const periodError = (from: string, to: string): string | null => {
  if (!from || !to) return 'Preencha as duas datas.';
  if (from < '2000-01-01') return 'Confira o ano da data inicial.';
  if (from > to) return 'A data inicial precisa vir antes da final.';
  if (to > `${Number(from.slice(0, 4)) + MAX_YEARS}${from.slice(4)}`) return `Escolha um período de até ${MAX_YEARS} anos.`;
  return null;
};

export default function CashFlowPage() {
  const [period, setPeriod] = useState(() => presetPeriods().month);
  const [report, setReport] = useState<CashFlow | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const { from, to } = period;
  const error = periodError(from, to);
  const presets = presetPeriods();
  const preset = PRESET_OPTIONS.find((o) => presets[o.value].from === from && presets[o.value].to === to)?.value;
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

  const changePeriod = (next: Partial<typeof period>) => {
    setFailed(false);
    setPeriod((p) => ({ ...p, ...next }));
  };

  const amount = (value?: number) => (current && !failed && value !== undefined ? formatCurrency(value) : '—');
  const movements = useMemo(() => report?.points.filter((p) => p.incomes || p.expenses).reverse() ?? [], [report]);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <PageHeader title="Fluxo de caixa" description="Quanto entrou, quanto saiu e como o saldo mudou no período." />

      <div>
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end gap-3">
          <Segmented<Preset | ''> label="Período" value={preset ?? ''} options={PRESET_OPTIONS} onChange={(p) => p && changePeriod(presets[p])} />
          <div className="grid grid-cols-2 max-[359px]:grid-cols-1 gap-3 sm:w-84">
            <label>
              <span className="block text-xs font-semibold text-muted mb-1.5">De</span>
              <input type="date" value={from} onChange={(e) => changePeriod({ from: e.target.value })} aria-describedby={error ? 'period-error' : undefined} className={`${inputClass(!!error)} px-2.5!`} />
            </label>
            <label>
              <span className="block text-xs font-semibold text-muted mb-1.5">Até</span>
              <input type="date" value={to} onChange={(e) => changePeriod({ to: e.target.value })} aria-describedby={error ? 'period-error' : undefined} className={`${inputClass(!!error)} px-2.5!`} />
            </label>
          </div>
        </div>
        {error && <p id="period-error" role="alert" className="mt-2 text-sm text-rose-300">{error}</p>}
      </div>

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
