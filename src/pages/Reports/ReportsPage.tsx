import { Link } from 'react-router';
import { Icon, PageHeader } from '../../components/ui';

/** Relatório novo: acrescente aqui, na rota e no título do AdminLayout. */
const REPORTS = [
  { to: '/relatorios/fluxo-de-caixa', icon: 'fa-chart-column', title: 'Fluxo de caixa', description: 'Entradas, saídas e saldo no período, por dia e por categoria.' },
  { to: '/relatorios/comandas', icon: 'fa-calendar-day', title: 'Comandas por dia', description: 'Comandas pagas em cada dia, com itens e forma de pagamento.' },
  { to: '/relatorios/estoque-baixo', icon: 'fa-triangle-exclamation', title: 'Estoque baixo', description: 'Itens acabando ou esgotados e quanto custa repor.' },
  { to: '/relatorios/projecoes', icon: 'fa-lightbulb', title: 'Projeções e ideias', description: 'Previsão do caixa e sugestões para vender mais e lucrar mais.' },
];

export default function ReportsPage() {
  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <PageHeader title="Relatórios" description="Escolha o que você quer acompanhar." />
      <ul className="border-y border-line divide-y divide-line-soft">
        {REPORTS.map((r) => (
          <li key={r.to}>
            <Link to={r.to} className="flex items-center gap-4 py-4 sm:px-2 hover:bg-surface transition-colors">
              <span className="h-10 w-10 shrink-0 rounded-lg bg-raised text-void-soft flex items-center justify-center"><Icon name={r.icon} /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{r.title}</span>
                <span className="block text-sm text-muted">{r.description}</span>
              </span>
              <Icon name="fa-chevron-right" className="text-xs text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
