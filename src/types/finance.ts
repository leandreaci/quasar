export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  /** A API devolve a categoria aninhada; pode faltar em lançamentos antigos. */
  category?: Category;
  date: string;
}

/** Corpo enviado ao criar um lançamento: a API recebe só o id da categoria. */
export interface NewTransaction {
  description: string;
  amount: number;
  type: TransactionType;
  categoryId?: string;
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Venda de Cartas', color: '#10b981' }, // emerald-500
  { id: '2', name: 'Inscrição Torneio', color: '#3b82f6' }, // blue-500
  { id: '3', name: 'Aluguel / Luz', color: '#ef4444' }, // red-500
  { id: '4', name: 'Compra de Estoque', color: '#f59e0b' }, // amber-500
  { id: '5', name: 'Outros', color: '#6b7280' }, // gray-500
];
