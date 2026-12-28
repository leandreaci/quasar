import type { TransactionType } from './finance';

export interface CashFlowPoint {
  /** YYYY-MM-DD por dia, YYYY-MM por mês */
  date: string;
  incomes: number;
  expenses: number;
  /** Saldo do caixa ao fim do dia ou do mês */
  balance: number;
}

export interface CashFlowCategory {
  id: number;
  name: string;
  type: TransactionType;
  total: number;
}

export interface CashFlow {
  from: string;
  to: string;
  groupedBy: 'day' | 'month';
  openingBalance: number;
  incomes: number;
  expenses: number;
  closingBalance: number;
  points: CashFlowPoint[];
  categories: CashFlowCategory[];
}

interface PaidTotals {
  count: number;
  cash: number;
  credit: number;
  total: number;
}

export interface TabReportEntry {
  id: number;
  customerName: string;
  summary: string;
  paidAt: string;
  cash: number;
  credit: number;
}

export interface TabReportDay extends PaidTotals {
  /** Dia do pagamento, no horário da loja */
  date: string;
  tabs: TabReportEntry[];
}

export interface TabReport extends PaidTotals {
  from: string;
  to: string;
  /** Abertas e fechadas neste momento, qualquer que seja o período */
  pending: { count: number; total: number };
  /** Só os dias com comanda paga, do mais recente para o mais antigo */
  days: TabReportDay[];
}

export interface ForecastProjection {
  days: number;
  incomes: number;
  /** Gastos da loja, sem os saques da LigaSegura */
  expenses: number;
  withdrawals: number;
  result: number;
  /** Faixa em que o resultado deve ficar em 8 de cada 10 vezes, se o ritmo não mudar */
  resultLow: number;
  resultHigh: number;
  balance: number;
}

interface WeekdayAverage {
  /** 0 é domingo */
  weekday: number;
  average: number;
}

export interface Forecast {
  history: { days: number; minDays: number };
  /** Vazio enquanto falta histórico */
  projections: ForecastProjection[];
  weekdays: { best: WeekdayAverage; worst: WeekdayAverage } | null;
  stock: {
    best: { id: number; name: string; profitPerMonth: number }[];
    runningOut: { id: number; name: string; stock: number; daysLeft: number; profitPerMonth: number }[];
    lowMargin: { id: number; name: string; margin: number; price: number; suggestedPrice: number; extraPerMonth: number | null }[];
    idle: { count: number; value: number; items: { id: number; name: string; stock: number }[] };
  };
  /** Abertas ou fechadas há mais de um dia */
  pendingTabs: { count: number; total: number };
  customerCredit: { count: number; total: number };
  inactiveCustomers: { count: number };
}
