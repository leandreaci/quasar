import type { Forecast } from '../../types/report';
import { formatCurrency } from '../../utils/format';
import { signedCurrency } from './cashFlowFormat';

export interface Idea {
  key: string;
  icon: string;
  title: string;
  text: string;
  /** Itens citados, com o número que justifica cada um */
  items?: { id: number; name: string; detail: string }[];
  link: { to: string; label: string };
}

const WEEKDAYS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
/** Só vale a pena citar o dia fraco quando a diferença é grande. */
const WEAK_DAY_RATIO = 0.6;

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
const percent = (value: number) => `${Math.round(value * 100)}%`;

const daysLeftText = (stock: number, days: number) => {
  if (stock <= 0) return 'esgotado';
  if (days === 0) return 'acaba hoje';
  return `dura cerca de ${plural(days, 'dia', 'dias')}`;
};

/** Transforma os números da API em sugestões; o que não tem dado não aparece. */
export const buildIdeas = ({ stock, weekdays, pendingTabs, customerCredit, inactiveCustomers }: Forecast): Idea[] => {
  const ideas: Idea[] = [];

  if (stock.runningOut.length) {
    ideas.push({
      key: 'running-out',
      icon: 'fa-boxes-packing',
      title: 'Reponha antes que falte',
      text: 'Estes itens vendem e estão acabando. Sem eles, a loja deixa de ganhar o lucro indicado.',
      items: stock.runningOut.map((i) => ({ id: i.id, name: i.name, detail: `${daysLeftText(i.stock, i.daysLeft)} · ${formatCurrency(i.profitPerMonth)} por mês` })),
      link: { to: '/relatorios/estoque-baixo', label: 'Ver estoque baixo' },
    });
  }
  if (stock.lowMargin.length) {
    ideas.push({
      key: 'low-margin',
      icon: 'fa-tag',
      title: 'Reveja preços com margem baixa',
      text: 'A margem está abaixo de 35%. O ganho indicado vale se a quantidade vendida não cair.',
      items: stock.lowMargin.map((i) => ({
        id: i.id,
        name: i.name,
        detail: `margem ${percent(i.margin)} · de ${formatCurrency(i.price)} para ${formatCurrency(i.suggestedPrice)}${i.extraPerMonth ? ` · ${signedCurrency(i.extraPerMonth)} por mês` : ''}`,
      })),
      link: { to: '/estoque', label: 'Ajustar no Estoque' },
    });
  }
  if (pendingTabs.count) {
    ideas.push({
      key: 'pending-tabs',
      icon: 'fa-receipt',
      title: 'Receba as comandas esquecidas',
      text: `${plural(pendingTabs.count, 'comanda está', 'comandas estão')} sem pagar há mais de um dia, somando ${formatCurrency(pendingTabs.total)}.`,
      link: { to: '/comandas', label: 'Abrir Comandas' },
    });
  }
  if (weekdays && weekdays.worst.average < weekdays.best.average * WEAK_DAY_RATIO) {
    const [worst, best] = [WEEKDAYS[weekdays.worst.weekday], WEEKDAYS[weekdays.best.weekday]];
    ideas.push({
      key: 'weekday',
      icon: 'fa-calendar-day',
      title: `Movimente a ${worst}`.replace('a sábado', 'o sábado').replace('a domingo', 'o domingo'),
      text: `É o dia mais fraco do balcão: média de ${formatCurrency(weekdays.worst.average)}, contra ${formatCurrency(weekdays.best.average)} no melhor dia, ${best}. Um torneio ou uma promoção nesse dia pode trazer gente.`,
      link: { to: '/relatorios/comandas', label: 'Ver comandas por dia' },
    });
  }
  if (inactiveCustomers.count) {
    ideas.push({
      key: 'inactive',
      icon: 'fa-user-clock',
      title: 'Chame de volta quem sumiu',
      text: `${plural(inactiveCustomers.count, 'cliente que já consumiu na loja não paga', 'clientes que já consumiram na loja não pagam')} uma comanda há mais de 30 dias. Uma mensagem sobre o próximo evento é um bom motivo para voltar.`,
      link: { to: '/clientes', label: 'Abrir Clientes' },
    });
  }
  if (customerCredit.count) {
    ideas.push({
      key: 'credit',
      icon: 'fa-coins',
      title: 'Lembre os clientes do crédito',
      text: `${plural(customerCredit.count, 'cliente tem', 'clientes têm')} ${formatCurrency(customerCredit.total)} em crédito na loja. Avisar é um bom convite para voltarem. Esse valor também é uma dívida da loja: conte com ele ao planejar as compras.`,
      link: { to: '/clientes', label: 'Abrir Clientes' },
    });
  }
  if (stock.idle.count) {
    ideas.push({
      key: 'idle',
      icon: 'fa-box-archive',
      title: 'Gire o que está parado',
      text: `${plural(stock.idle.count, 'item cadastrado há mais de 30 dias ainda não saiu', 'itens cadastrados há mais de 30 dias ainda não saíram')}: ${formatCurrency(stock.idle.value)} parados, a preço de custo. Combo ou desconto ajuda a liberar esse dinheiro.`,
      items: stock.idle.items.map((i) => ({ id: i.id, name: i.name, detail: `${i.stock} un. em estoque` })),
      link: { to: '/estoque', label: 'Abrir Estoque' },
    });
  }
  if (stock.best.length) {
    ideas.push({
      key: 'best',
      icon: 'fa-star',
      title: 'Dê destaque ao que mais dá lucro',
      text: 'Deixe estes itens à vista no balcão e ofereça junto com a comanda.',
      items: stock.best.map((i) => ({ id: i.id, name: i.name, detail: `${formatCurrency(i.profitPerMonth)} de lucro por mês` })),
      link: { to: '/estoque', label: 'Abrir Estoque' },
    });
  }
  return ideas;
};
