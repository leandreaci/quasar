import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { reportService } from '../../services/reportService';
import type { TabReport, TabReportEntry } from '../../types/report';
import { formatCurrency } from '../../utils/format';
import { EmptyState, Icon, ListSkeleton, LoadError, PageHeader, Stat, Stats } from '../../components/ui';
import { linkClass } from '../../components/ui/styles';
import { pointLabel, roundTicks } from './cashFlowFormat';
import { axisTick, compact, margin } from './chartStyle';
import PeriodFilter from './PeriodFilter';
import { addDays, parseDay, periodError, presetPeriod, type Period } from './period';
import TooltipBox from './TooltipBox';

const PRESETS = ['today', 'month', 'lastMonth'] as const;

const plural = (count: number) => `${count} ${count === 1 ? 'comanda' : 'comandas'}`;
const dayTitle = (day: string) => parseDay(day).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' });
const timeOf = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });

const paidWith = ({ cash, credit }: Pick<TabReportEntry, 'cash' | 'credit'>) => {
  if (!credit) return 'dinheiro';
  if (!cash) return 'crédito da loja';
  return `${formatCurrency(cash)} em dinheiro e ${formatCurrency(credit)} em crédito`;
};

interface ChartPoint {
  date: string;
  count: number;
  total: number;
}

function DayTooltip({ active, payload }: { active?: boolean; payload?: readonly { payload?: ChartPoint }[] }) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <TooltipBox
      title={pointLabel(point.date, 'long')}
      rows={[
        { label: 'Total', value: formatCurrency(point.total), color: 'var(--color-uncommon)' },
        { label: 'Comandas', value: String(point.count) },
      ]}
    />
  );
}

/** Os valores também estão na lista de dias, então o gráfico fica fora do leitor de tela. */
function DailyChart({ report }: { report: TabReport }) {
  const byDay = new Map(report.days.map((d) => [d.date, d]));
  const data: ChartPoint[] = [];
  for (let date = report.from; date <= report.to; date = addDays(date, 1)) {
    const day = byDay.get(date);
    data.push({ date, count: day?.count ?? 0, total: day?.total ?? 0 });
  }
  const ticks = roundTicks(0, Math.max(...data.map((d) => d.total)));

  return (
    <section aria-labelledby="chart-title" className="min-w-0">
      <h2 id="chart-title" className="text-lg font-bold mb-4">Total das comandas por dia</h2>
      <div aria-hidden="true" className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={margin} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="var(--color-line-soft)" />
            <XAxis dataKey="date" tickFormatter={(d: string) => pointLabel(d)} tick={axisTick} tickLine={false} axisLine={{ stroke: 'var(--color-faint)' }} minTickGap={24} />
            <YAxis width={52} ticks={ticks} domain={[0, ticks[ticks.length - 1]]} interval={0} tickFormatter={(v: number) => compact.format(v)} tick={axisTick} tickLine={false} axisLine={false} />
            <Tooltip content={<DayTooltip />} cursor={{ fill: 'var(--color-surface)' }} />
            <Bar dataKey="total" fill="var(--color-uncommon)" maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default function TabsReportPage() {
  const [period, setPeriod] = useState(() => presetPeriod('month'));
  const [report, setReport] = useState<TabReport | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const { from, to } = period;
  const error = periodError(period, { days: 92 });
  // O relatório na tela ainda é o do período anterior enquanto o novo não chega.
  const current = report?.from === from && report.to === to;
  const ready = current && !failed;

  useEffect(() => {
    if (error) return;
    let active = true;
    reportService.getTabs(from, to)
      .then((data) => {
        if (!active) return;
        setReport(data);
        setFailed(false);
      })
      .catch((e) => {
        console.error('Error loading tabs report:', e);
        if (active) setFailed(true);
      });
    return () => { active = false; };
  }, [from, to, error, reloadKey]);

  const changePeriod = (next: Period) => {
    setFailed(false);
    setPeriod(next);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <PageHeader title="Comandas por dia" back={{ to: '/relatorios', label: 'Voltar para Relatórios' }} description="Comandas pagas, pelo dia do pagamento." />
      <PeriodFilter period={period} presets={PRESETS} error={error} onChange={changePeriod} />

      <div className="space-y-3">
        <Stats>
          <Stat label="Comandas pagas">{ready ? report.count : '—'}</Stat>
          <Stat label="Total">{ready ? formatCurrency(report.total) : '—'}</Stat>
          <Stat label="Em dinheiro">{ready ? formatCurrency(report.cash) : '—'}</Stat>
          <Stat label="Em crédito da loja">{ready ? formatCurrency(report.credit) : '—'}</Stat>
          <Stat label="Média por comanda">{ready && report.count ? formatCurrency(report.total / report.count) : '—'}</Stat>
        </Stats>
        {ready && report.pending.count > 0 && (
          <p className="text-sm text-muted">
            Sem pagar neste momento: {plural(report.pending.count)}, {formatCurrency(report.pending.total)}.{' '}
            <Link to="/comandas" className={linkClass}>Abrir Comandas</Link>
          </p>
        )}
      </div>

      {failed && !error && (
        <LoadError message="Não foi possível carregar o relatório." onRetry={() => { setFailed(false); setReloadKey((k) => k + 1); }} />
      )}
      {!report && !failed && !error && <ListSkeleton rows={6} label="Carregando relatório" />}
      {report && !failed && (
        <div aria-busy={!current} className={`space-y-10 transition-opacity ${current ? '' : 'opacity-50'}`}>
          {report.days.length === 0 ? (
            <EmptyState title="Nenhuma comanda paga nesse período." />
          ) : (
            <>
              {report.from !== report.to && <DailyChart key={`${report.from}/${report.to}`} report={report} />}
              <section aria-labelledby="days-title">
                <h2 id="days-title" className="text-lg font-bold mb-3">Dia a dia</h2>
                <div className="border-y border-line divide-y divide-line">
                  {report.days.map((day) => (
                    <details key={`${report.from}/${report.to}/${day.date}`} open={report.days.length === 1} className="group">
                      <summary className="flex items-center gap-3 py-3.5 cursor-pointer list-none [&::-webkit-details-marker]:hidden hover:bg-surface transition-colors">
                        <Icon name="fa-chevron-right" className="w-4 text-center text-xs text-muted transition-transform group-open:rotate-90" />
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold first-letter:uppercase">{dayTitle(day.date)}</span>
                          <span className="block text-xs text-muted">{plural(day.count)} · {paidWith(day)}</span>
                        </span>
                        <span className="font-bold whitespace-nowrap">{formatCurrency(day.total)}</span>
                      </summary>
                      <ul className="pb-3 pl-7 divide-y divide-line-soft">
                        {day.tabs.map((tab) => (
                          <li key={tab.id} className="flex items-start gap-3 py-3 text-sm">
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold break-words">{tab.customerName}</p>
                              <p className="text-muted break-words">{tab.summary}</p>
                              <p className="text-xs text-muted mt-0.5">{timeOf(tab.paidAt)} · {paidWith(tab)}</p>
                            </div>
                            <span className="font-semibold whitespace-nowrap">{formatCurrency(tab.cash + tab.credit)}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      )}
    </div>
  );
}
