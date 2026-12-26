import api from './api';
import type { CreditMovement } from '../types/credit';

/** Crédito da loja. O saldo de cada cliente vem em `Customer.credit`. */
export const creditService = {
  /** Extrato do cliente, do mais recente para o mais antigo. */
  async getMovements(customerId: string): Promise<CreditMovement[]> {
    const response = await api.get<{ data: CreditMovement[] }>(`/customer/${customerId}/credit`);
    return response.data.data;
  },

  /** Valor positivo adiciona, negativo retira. */
  async addMovement(customerId: string, amount: number, description: string): Promise<void> {
    await api.post(`/customer/${customerId}/credit`, { amount, description });
  },
};
