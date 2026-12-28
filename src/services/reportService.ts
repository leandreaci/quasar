import api from './api';
import type { CashFlow } from '../types/report';

export const reportService = {
  async getCashFlow(from: string, to: string): Promise<CashFlow> {
    const response = await api.get<{ data: CashFlow }>('/report/cash-flow', { params: { from, to } });
    if (!Array.isArray(response.data?.data?.points)) throw new Error('Resposta inesperada de /report/cash-flow');
    return response.data.data;
  },
};
