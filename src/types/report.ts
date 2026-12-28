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
