import api, { getAllPages } from './api';
import type { Transaction, NewTransaction, Category } from '../types/finance';
import { localDay } from '../utils/format';

const TRANSACTIONS_ENDPOINT = '/transaction';
const CATEGORIES_ENDPOINT = '/transaction/category';

export const financeService = {
  async getTransactions(): Promise<Transaction[]> {
    const transactions = await getAllPages<Transaction>(TRANSACTIONS_ENDPOINT);
    // A API guarda só o dia e lista do mais antigo para o mais novo: invertido, o último do dia vem primeiro.
    // "2026-12-26" sozinho seria lido em UTC e apareceria como o dia anterior no Brasil.
    return transactions.reverse().map((t) => (/^\d{4}-\d{2}-\d{2}$/.test(t.date) ? { ...t, date: `${t.date}T00:00:00` } : t));
  },

  async addTransaction(transaction: NewTransaction): Promise<Transaction> {
    const newTransaction = {
      ...transaction,
      date: localDay()
    };

    const response = await api.post(TRANSACTIONS_ENDPOINT, newTransaction);
    return response.data;
  },

  async getCategories(): Promise<Category[]> {
    return getAllPages<Category>(CATEGORIES_ENDPOINT);
  },

  async addCategory(category: Omit<Category, 'id'>): Promise<Category> {
    const response = await api.post(CATEGORIES_ENDPOINT, category);
    return response.data;
  },

  async updateCategory(id: string, category: Omit<Category, 'id'>): Promise<Category> {
    const response = await api.put(`${CATEGORIES_ENDPOINT}/${id}`, category);
    return response.data;
  },

  async getBalance() {
    const transactions = await this.getTransactions();

    const incomes = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);

    return {
      incomes,
      expenses,
      total: incomes - expenses
    };
  }
};
