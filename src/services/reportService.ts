import api from './api';
import type { CashFlow, TabReport } from '../types/report';

export const reportService = {
  async getCashFlow(from: string, to: string): Promise<CashFlow> {
    const response = await api.get<{ data: CashFlow }>('/report/cash-flow', { params: { from, to } });
    if (!Array.isArray(response.data?.data?.points)) throw new Error('Resposta inesperada de /report/cash-flow');
    return response.data.data;
  },

  /** Comandas pagas em cada dia do período, de até 92 dias. */
  async getTabs(from: string, to: string): Promise<TabReport> {
    const response = await api.get<{ data: TabReport }>('/report/tabs', { params: { from, to } });
    if (!Array.isArray(response.data?.data?.days)) throw new Error('Resposta inesperada de /report/tabs');
    return response.data.data;
  },
};
