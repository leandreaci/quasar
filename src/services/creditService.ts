import api from './api';

/** Crédito registrado no Quasar. O saldo de cada cliente vem em `Customer.credit`. */
export const creditService = {
  /** Valor positivo adiciona, negativo retira. */
  async addMovement(customerId: string, amount: number, description: string): Promise<void> {
    await api.post(`/customer/${customerId}/credit`, { amount, description });
  },
};
