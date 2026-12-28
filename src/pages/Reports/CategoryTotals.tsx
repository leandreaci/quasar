import type { CashFlowCategory } from '../../types/report';
import { formatCurrency } from '../../utils/format';

const MAX_ROWS = 7;

interface CategoryTotalsProps {
  id: string;
  title: string;
  empty: string;
  rows: CashFlowCategory[];
  total: number;
  barClass: string;
}

/** Categorias da maior para a menor; o excedente vira "Demais categorias". */
export default function CategoryTotals({ id, title, empty, rows, total, barClass }: CategoryTotalsProps) {
  const visible = rows.length <= MAX_ROWS
    ? rows.map((r) => ({ key: String(r.id), name: r.name, total: r.total }))
    : [
        ...rows.slice(0, MAX_ROWS - 1).map((r) => ({ key: String(r.id), name: r.name, total: r.total })),
        { key: 'rest', name: 'Demais categorias', total: rows.slice(MAX_ROWS - 1).reduce((acc, r) => acc + r.total, 0) },
      ];
  const max = Math.max(...visible.map((r) => r.total), 0);

  return (
    <section aria-labelledby={id} className="min-w-0">
      <h2 id={id} className="text-lg font-bold mb-4">{title}</h2>
      {visible.length === 0 ? (
        <p className="text-sm text-muted">{empty}</p>
      ) : (
        <ul className="space-y-4">
          {visible.map((r) => (
            <li key={r.key}>
              <div className="flex items-baseline gap-3 text-sm">
                <span className="min-w-0 break-words font-semibold">{r.name}</span>
                <span className="ml-auto shrink-0 text-muted">{Math.round((r.total / total) * 100)}%</span>
                <span className="shrink-0 font-semibold">{formatCurrency(r.total)}</span>
              </div>
              <div aria-hidden="true" className="mt-1.5 h-2">
                <div className={`h-full min-w-0.5 rounded-r ${barClass}`} style={{ width: `${(r.total / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
