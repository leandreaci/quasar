import { Area, AreaChart, Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { CashFlow, CashFlowPoint } from '../../types/report';
import { formatCurrency } from '../../utils/format';
import { pointLabel, roundTicks, signedCurrency } from './cashFlowFormat';

/** Par validado para daltonismo sobre o fundo Tinta; o lado do zero também separa os dois. */
const INCOME = 'var(--color-emerald-500)';
const EXPENSE = 'var(--color-rose-600)';
const BALANCE = 'var(--color-fg)';

const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });
const axisTick = { fill: 'var(--color-muted)', fontSize: 12 };
const margin = { top: 8, right: 8, bottom: 0, left: 0 };

interface TooltipProps {
  active?: boolean;
  payload?: readonly { payload?: CashFlowPoint }[];
}

function TooltipBox({ point, rows }: { point: CashFlowPoint; rows: { label: string; value: string; color?: string }[] }) {
  return (
    <div className="rounded-xl border border-line bg-raised px-3 py-2.5 text-sm">
      <p className="text-xs text-muted mb-1.5">{pointLabel(point.date, 'long')}</p>
      {rows.map((r) => (
        <p key={r.label} className="flex items-center gap-2">
          <span className="h-0.5 w-3 rounded-full" style={{ background: r.color }} />
          <span className="text-muted">{r.label}</span>
          <span className="ml-auto pl-4 font-semibold">{r.value}</span>
        </p>
      ))}
    </div>
  );
}

function FlowTooltip({ active, payload }: TooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <TooltipBox
      point={point}
      rows={[
        { label: 'Entradas', value: formatCurrency(point.incomes), color: INCOME },
        { label: 'Saídas', value: formatCurrency(point.expenses), color: EXPENSE },
        { label: 'Resultado', value: signedCurrency(point.incomes - point.expenses) },
      ]}
    />
  );
}

function BalanceTooltip({ active, payload }: TooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return <TooltipBox point={point} rows={[{ label: 'Saldo', value: formatCurrency(point.balance), color: BALANCE }]} />;
}

function LegendKey({ color, children }: { color: string; children: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="h-3 w-3 rounded-[3px]" style={{ background: color }} />
      {children}
    </span>
  );
}

/** Os valores também estão na tabela da página, então os gráficos ficam fora do leitor de tela. */
export default function CashFlowCharts({ report }: { report: CashFlow }) {
  const unit = report.groupedBy === 'day' ? 'dia' : 'mês';
  const data = report.points.map((p) => ({ ...p, out: -p.expenses }));
  const xAxis = (
    <XAxis dataKey="date" tickFormatter={(d: string) => pointLabel(d)} tick={axisTick} tickLine={false} axisLine={false} minTickGap={24} />
  );
  const yAxis = (ticks: number[]) => (
    <YAxis width={52} ticks={ticks} domain={[ticks[0], ticks[ticks.length - 1]]} interval={0} tickFormatter={(v: number) => compact.format(v)} tick={axisTick} tickLine={false} axisLine={false} />
  );
  const flowTicks = roundTicks(-Math.max(...data.map((p) => p.expenses)), Math.max(...data.map((p) => p.incomes)));
  const balanceTicks = roundTicks(Math.min(...data.map((p) => p.balance)), Math.max(...data.map((p) => p.balance)));
  const grid = <CartesianGrid vertical={false} stroke="var(--color-line-soft)" />;

  return (
    <div className="space-y-10">
      <section aria-labelledby="flow-title" className="min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 mb-4">
          <h2 id="flow-title" className="text-lg font-bold">Entradas e saídas por {unit}</h2>
          <p className="flex gap-5 text-sm text-muted">
            <LegendKey color={INCOME}>Entradas</LegendKey>
            <LegendKey color={EXPENSE}>Saídas</LegendKey>
          </p>
        </div>
        <div aria-hidden="true" className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={margin} stackOffset="sign" syncId="cash-flow" accessibilityLayer={false}>
              {grid}
              {xAxis}
              {yAxis(flowTicks)}
              <Tooltip content={<FlowTooltip />} cursor={{ fill: 'var(--color-surface)' }} />
              <Bar dataKey="incomes" stackId="flow" fill={INCOME} maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="out" stackId="flow" fill={EXPENSE} maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              <ReferenceLine y={0} stroke="var(--color-faint)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section aria-labelledby="balance-title" className="min-w-0">
        <h2 id="balance-title" className="text-lg font-bold mb-4">Saldo do caixa no fim de cada {unit}</h2>
        <div aria-hidden="true" className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={margin} syncId="cash-flow" accessibilityLayer={false}>
              {grid}
              {xAxis}
              {yAxis(balanceTicks)}
              <Tooltip content={<BalanceTooltip />} cursor={{ stroke: 'var(--color-faint)' }} />
              <ReferenceLine y={0} stroke="var(--color-faint)" />
              <Area
                dataKey="balance"
                type="linear"
                stroke={BALANCE}
                strokeWidth={2}
                fill={BALANCE}
                fillOpacity={0.08}
                dot={data.length === 1 ? { r: 4, fill: BALANCE } : false}
                activeDot={{ r: 5, fill: BALANCE, stroke: 'var(--color-ink)', strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
