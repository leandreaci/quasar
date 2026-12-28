import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { reportService } from '../../services/reportService';
import type { Forecast } from '../../types/report';
import { formatCurrency } from '../../utils/format';
import { EmptyState, Icon, ListSkeleton, LoadError, PageHeader, Stat, Stats } from '../../components/ui';
import { linkClass } from '../../components/ui/styles';
import { plain, signedCurrency, signedPlain } from './cashFlowFormat';
import { buildIdeas } from './forecastIdeas';

const tone = (value: number) => (value < 0 ? 'text-rose-300' : '');

function Projections({ forecast }: { forecast: Forecast }) {
  const { history, projections } = forecast;
  const next = projections[0];
  if (!next) {
    return (
      <EmptyState title="Ainda não há histórico para projetar.">
        São necessários pelo menos {history.minDays} dias completos de lançamentos no caixa. {history.days > 0 && `Por enquanto há ${history.days}.`}
      </EmptyState>
    );
  }
  const rows: { label: string; value: (p: typeof next) => ReactNode; strong?: boolean }[] = [
    { label: 'Entradas', value: (p) => plain.format(p.incomes) },
    { label: 'Gastos', value: (p) => plain.format(p.expenses) },
    { label: 'Resultado', value: (p) => signedPlain(p.result), strong: true },
    { label: 'Faixa provável', value: (p) => <>{signedPlain(p.resultLow)} a <span className="inline-block">{signedPlain(p.resultHigh)}</span></> },
    ...(next.withdrawals ? [{ label: 'Saques da LigaSegura', value: (p: typeof next) => plain.format(p.withdrawals) }] : []),
    { label: 'Saldo do caixa no fim', value: (p) => plain.format(p.balance) },
  ];

  return (
    <div className="space-y-6">
      <Stats>
        <Stat label="Entradas" className="text-emerald-300">{formatCurrency(next.incomes)}</Stat>
        <Stat label="Gastos" className="text-rose-300">{formatCurrency(next.expenses)}</Stat>
        <Stat label="Resultado" className={tone(next.result)}>{signedCurrency(next.result)}</Stat>
      </Stats>
      <p className="max-w-[70ch] text-muted">
        Pelo ritmo atual, o resultado dos próximos {next.days} dias deve ficar entre{' '}
        <strong className="font-semibold text-fg">{signedCurrency(next.resultLow)}</strong> e{' '}
        <strong className="font-semibold text-fg">{signedCurrency(next.resultHigh)}</strong>.
      </p>
      <table className="w-full border-y border-line text-xs sm:text-sm">
        <caption className="sr-only">Projeção por prazo, em reais</caption>
        <thead>
          <tr className="text-right text-xs text-muted border-b border-line">
            <th scope="col" className="py-2.5 text-left font-semibold">Em reais</th>
            {projections.map((p) => <th key={p.days} scope="col" className="py-2.5 pl-2 sm:pl-4 font-semibold">{p.days} dias</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-line-soft">
          {rows.map((r) => (
            <tr key={r.label} className={`text-right ${r.strong ? 'font-bold' : ''}`}>
              <th scope="row" className={`py-3 text-left ${r.strong ? '' : 'font-normal text-muted'}`}>{r.label}</th>
              {projections.map((p) => <td key={p.days} className="py-3 pl-2 sm:pl-4">{r.value(p)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="max-w-[70ch] text-sm text-muted">
        Média dos últimos {history.days} dias completos. É uma estimativa: não prevê feriados, lançamentos de coleção, torneios nem contas que ainda não apareceram no caixa.
        {next.withdrawals > 0 && ' Os saques da LigaSegura ficam fora dos gastos, mas reduzem o saldo do caixa.'}
      </p>
    </div>
  );
}

function Ideas({ forecast }: { forecast: Forecast }) {
  const ideas = buildIdeas(forecast);
  if (ideas.length === 0) {
    return <EmptyState title="Nenhuma sugestão por enquanto.">Elas aparecem conforme o estoque, as comandas e o caixa são usados.</EmptyState>;
  }
  return (
    <ul className="border-y border-line divide-y divide-line">
      {ideas.map((idea) => (
        <li key={idea.key} className="flex items-start gap-4 py-5">
          <span className="h-10 w-10 shrink-0 rounded-lg bg-raised text-muted flex max-[379px]:hidden items-center justify-center"><Icon name={idea.icon} /></span>
          <div className="min-w-0 flex-1">
            <h3 className="font-bold">{idea.title}</h3>
            <p className="mt-0.5 max-w-[70ch] text-sm text-muted">{idea.text}</p>
            {idea.items && (
              <ul className="mt-3 max-w-3xl space-y-2 text-sm">
                {idea.items.map((item) => (
                  <li key={item.id} className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                    <span className="min-w-0 break-words font-semibold">{item.name}</span>
                    <span className="text-muted sm:text-right">{item.detail}</span>
                  </li>
                ))}
              </ul>
            )}
            <Link to={idea.link.to} className={`${linkClass} mt-1`}>{idea.link.label}</Link>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function ForecastPage() {
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    reportService.getForecast()
      .then((data) => { if (active) setForecast(data); })
      .catch((e) => {
        console.error('Error loading forecast:', e);
        if (active) setFailed(true);
      });
    return () => { active = false; };
  }, [reloadKey]);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <PageHeader title="Projeções e ideias" back={{ to: '/relatorios', label: 'Voltar para Relatórios' }} description="Para onde o caixa está indo e o que pode aumentar vendas e lucro." />
      {failed ? (
        <LoadError message="Não foi possível carregar o relatório." onRetry={() => { setFailed(false); setReloadKey((k) => k + 1); }} />
      ) : !forecast ? (
        <ListSkeleton rows={6} label="Carregando relatório" />
      ) : (
        <div className="space-y-12">
          <section aria-labelledby="projection-title">
            <h2 id="projection-title" className="text-lg font-bold mb-4">Próximos 30 dias</h2>
            <Projections forecast={forecast} />
          </section>
          <section aria-labelledby="ideas-title">
            <h2 id="ideas-title" className="text-lg font-bold">Ideias para vender mais e lucrar mais</h2>
            <p className="mt-1 mb-4 text-sm text-muted">Calculadas com o estoque, as comandas e o caixa. Os valores por mês usam a média de saídas desde o cadastro de cada item.</p>
            <Ideas forecast={forecast} />
          </section>
        </div>
      )}
    </div>
  );
}
