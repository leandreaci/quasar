import type { Transaction, Category } from '../types/finance';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface TransactionFilters {
  startDate?: string;
  endDate?: string;
  type?: 'income' | 'expense' | 'all';
}

export const financeService = {
  async getTransactions(filters?: TransactionFilters): Promise<Transaction[]> {
    let url = `${BASE_URL}/transaction?_sort=date`;

    // Note: json-server filters might need specific query params
    // For simplicity, we can fetch all and filter in memory if params are complex,
    // or use json-server's native filtering like ?type=income
    if (filters?.type && filters.type !== 'all') {
      url += `&type=${filters.type}`;
    }

    const response = await fetch(url);
    let data: Transaction[] = await response.json();

    // Client-side date filtering since json-server date filtering is limited
    if (filters?.startDate) {
      data = data.filter(t => new Date(t.date) >= new Date(filters.startDate!));
    }
    if (filters?.endDate) {
      data = data.filter(t => new Date(t.date) <= new Date(filters.endDate!));
    }

    return data;
  },

  async addTransaction(transaction: Omit<Transaction, 'id' | 'date'>): Promise<Transaction> {
    const newTransaction = {
      ...transaction,
      date: new Date().toISOString()
    };

    const response = await fetch(`${BASE_URL}/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTransaction)
    });

    return response.json();
  },

  async getCategories(): Promise<Category[]> {
    const response = await fetch(`${BASE_URL}/transaction/category`);
    return response.json();
  },

  async addCategory(category: Omit<Category, 'id'>): Promise<Category> {
    const response = await fetch(`${BASE_URL}/transaction/category`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(category)
    });
    return response.json();
  },

  async updateCategory(id: string, category: Omit<Category, 'id'>): Promise<Category> {
    const response = await fetch(`${BASE_URL}/categories/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(category)
    });
    return response.json();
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
