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
