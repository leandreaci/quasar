import type { Transaction } from '../types/finance';
import { formatCurrency } from '../utils/format';
import { Icon } from './ui';

export default function TransactionList({ transactions }: { transactions: Transaction[] }) {
  return (
    <ul className="divide-y divide-line-soft border-y border-line">
      {transactions.map((t) => {
        const income = t.type === 'income';
        const tone = income ? 'text-emerald-300' : 'text-rose-300';
        return (
          <li key={t.id} className="flex items-center gap-3 sm:gap-4 py-3.5">
            <span className={`h-9 w-9 rounded-lg flex max-[379px]:hidden items-center justify-center shrink-0 ${income ? 'bg-emerald-500/10' : 'bg-rose-500/10'} ${tone}`}>
              <Icon name={income ? 'fa-arrow-down' : 'fa-arrow-up'} className="text-sm" />
            </span>
            <div className="flex-1 min-w-0">
              <span className="sr-only">{income ? 'Entrada' : 'Saída'}</span>
              <p className="font-semibold line-clamp-2 break-words">{t.description}</p>
              <p className="text-xs text-muted mt-0.5">
                {t.category?.name ?? 'Sem categoria'} · {new Date(t.date).toLocaleDateString('pt-BR')}
              </p>
            </div>
            <p className={`font-bold whitespace-nowrap ${tone}`}>{income ? '+' : '−'} {formatCurrency(t.amount)}</p>
          </li>
        );
      })}
    </ul>
  );
}
