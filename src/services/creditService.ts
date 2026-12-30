import api from './api';

/** Crédito na LigaMagic e crédito registrado no Quasar, cujo saldo vem em `Customer.credit`. */
export const creditService = {
  /** Saldo do cliente na LigaMagic, consultado na hora. Leva cerca de 15 segundos. */
  async getLigaBalance(customerId: string): Promise<number> {
    const response = await api.get<{ data: { balance: number } }>(`/customer/${customerId}/liga-credit`);
    if (typeof response.data?.data?.balance !== 'number') throw new Error('Resposta inesperada de /liga-credit');
    return response.data.data.balance;
  },

  /** Valor positivo adiciona, negativo retira. */
  async addMovement(customerId: string, amount: number, description: string): Promise<void> {
    await api.post(`/customer/${customerId}/credit`, { amount, description });
  },
};
