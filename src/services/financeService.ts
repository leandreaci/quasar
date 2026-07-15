import api from './api';
import type { Transaction, Category } from '../types/finance';

const TRANSACTIONS_ENDPOINT = '/transaction';
const CATEGORIES_ENDPOINT = '/transaction/category';

export interface TransactionFilters {
  startDate?: string;
  endDate?: string;
  type?: 'income' | 'expense' | 'all';
}

export const financeService = {
  async getTransactions(filters?: TransactionFilters): Promise<Transaction[]> {
    let url = `${TRANSACTIONS_ENDPOINT}?_sort=date`;

    if (filters?.type && filters.type !== 'all') {
      url += `&type=${filters.type}`;
    }

    const response = await api.get(url);
    let data = response.data;

    if (data && !Array.isArray(data)) {
      const obj = data as Record<string, unknown>;
      if (Array.isArray(obj.data)) {
        data = obj.data;
      } else if (Array.isArray(obj.transactions)) {
        data = obj.transactions;
      } else {
        console.error('getTransactions: response.data is not an array', data);
        data = [];
      }
    } else if (!data) {
      data = [];
    }

    // Client-side date filtering since json-server date filtering is limited
    if (filters?.startDate) {
      data = (data as Transaction[]).filter(t => new Date(t.date) >= new Date(filters.startDate!));
    }
    if (filters?.endDate) {
      data = (data as Transaction[]).filter(t => new Date(t.date) <= new Date(filters.endDate!));
    }

    return data as Transaction[];
  },

  async addTransaction(transaction: Omit<Transaction, 'id' | 'date'>): Promise<Transaction> {
    const newTransaction = {
      ...transaction,
      date: new Date().toISOString()
    };

    const response = await api.post(TRANSACTIONS_ENDPOINT, newTransaction);
    return response.data;
  },

  async getCategories(): Promise<Category[]> {
    const response = await api.get(CATEGORIES_ENDPOINT);
    let data = response.data;

    if (data && !Array.isArray(data)) {
      const obj = data as Record<string, unknown>;
      if (Array.isArray(obj.data)) {
        data = obj.data;
      } else if (Array.isArray(obj.categories)) {
        data = obj.categories;
      } else {
        console.error('getCategories: response.data is not an array', data);
        data = [];
      }
    } else if (!data) {
      data = [];
    }
    return data as Category[];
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

    if (!Array.isArray(transactions)) {
      console.error('getBalance: transactions is not an array', transactions);
      return { incomes: 0, expenses: 0, total: 0 };
    }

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
