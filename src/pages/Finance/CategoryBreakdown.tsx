import { useMemo, useState } from 'react';
import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Transaction, TransactionType } from '../../types/finance';
import { formatCurrency } from '../../utils/format';
import { Segmented } from '../../components/ui';

const MAX_BARS = 7;
const ROW_HEIGHT = 52;

const OPTIONS = [
  { value: 'expense', label: 'Saídas' },
  { value: 'income', label: 'Entradas' },
] as const;

const BAR_COLOR: Record<TransactionType, string> = {
  income: 'var(--color-emerald-500)',
  expense: 'var(--color-rose-500)',
};

const shorten = (name: string) => (name.length > 16 ? `${name.slice(0, 15)}…` : name);

/** Soma por categoria, sem misturar entradas com saídas. O excedente vira "Demais". */
function totalsByCategory(transactions: Transaction[], type: TransactionType) {
  const totals = new Map<string, number>();
  for (const t of transactions) {
    if (t.type !== type) continue;
    const name = t.category?.name ?? 'Sem categoria';
    totals.set(name, (totals.get(name) ?? 0) + t.amount);
  }
  const rows = [...totals].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  if (rows.length <= MAX_BARS) return rows;
  const rest = rows.slice(MAX_BARS - 1).reduce((acc, r) => acc + r.value, 0);
  return [...rows.slice(0, MAX_BARS - 1), { name: 'Demais', value: rest }];
}

export default function CategoryBreakdown({ transactions, typeFilter }: { transactions: Transaction[]; typeFilter: 'all' | TransactionType }) {
  const [choice, setChoice] = useState<TransactionType>('expense');
  const type = typeFilter === 'all' ? choice : typeFilter;
  const rows = useMemo(() => totalsByCategory(transactions, type), [transactions, type]);
  const typeLabel = type === 'income' ? 'Entradas' : 'Saídas';

  return (
    <section aria-labelledby="breakdown-title" className="min-w-0 space-y-4">
      <h2 id="breakdown-title" className="text-lg font-bold">{typeLabel} por categoria</h2>
      {typeFilter === 'all' && <Segmented label="Tipo do gráfico" value={choice} options={OPTIONS} onChange={setChoice} />}

      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">Sem {typeLabel.toLowerCase()} no período.</p>
      ) : (
        <>
          <div aria-hidden="true" style={{ height: rows.length * ROW_HEIGHT }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 92, bottom: 0, left: 0 }} barSize={16} accessibilityLayer={false}>
                <XAxis type="number" hide domain={[0, 'dataMax']} />
                <YAxis type="category" dataKey="name" width={116} axisLine={false} tickLine={false} tickFormatter={shorten} tick={{ fill: 'var(--color-muted)', fontSize: 13 }} />
                <Tooltip
                  cursor={{ fill: 'var(--color-surface)' }}
                  formatter={(value) => [formatCurrency(Number(value)), typeLabel]}
                  contentStyle={{ background: 'var(--color-raised)', border: '1px solid var(--color-line)', borderRadius: 12, fontSize: 13 }}
                  labelStyle={{ color: 'var(--color-fg)', fontWeight: 600 }}
                  itemStyle={{ color: 'var(--color-muted)' }}
                />
                <Bar dataKey="value" fill={BAR_COLOR[type]} radius={[0, 4, 4, 0]} isAnimationActive={false}>
                  <LabelList dataKey="value" position="right" formatter={(value) => formatCurrency(Number(value))} style={{ fill: 'var(--color-fg)', fontSize: 13, fontWeight: 600 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <table className="sr-only">
            <caption>{typeLabel} por categoria</caption>
            <thead><tr><th scope="col">Categoria</th><th scope="col">Total</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.name}><th scope="row">{r.name}</th><td>{formatCurrency(r.value)}</td></tr>)}</tbody>
          </table>
        </>
      )}
    </section>
  );
}
