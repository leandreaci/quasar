import api from './api';
import type { Customer, CustomerInput } from '../types/customer';

const ENDPOINT = '/customer';

/** A API devolve ids numéricos; na tela eles são sempre texto. */
const toCustomer = (data: Customer): Customer => ({ ...data, id: String(data.id) });

export const customerService = {
  async getCustomers(): Promise<Customer[]> {
    const response = await api.get<{ data: Customer[] }>(ENDPOINT);
    return response.data.data.map(toCustomer);
  },

  async createCustomer(data: CustomerInput): Promise<Customer> {
    const response = await api.post<{ data: Customer }>(ENDPOINT, data);
    return toCustomer(response.data.data);
  },

  async updateCustomer(id: string, data: CustomerInput): Promise<Customer> {
    const response = await api.put<{ data: Customer }>(`${ENDPOINT}/${id}`, data);
    return toCustomer(response.data.data);
  },

  /** Consulta a LigaMagic e guarda o saldo no cadastro. Leva cerca de 15 segundos. */
  async refreshLigaCredit(id: string): Promise<Customer> {
    const response = await api.post<{ data: Customer }>(`${ENDPOINT}/${id}/liga-credit`);
    return toCustomer(response.data.data);
  },

  /** A API recusa quem tem comanda aberta ou crédito. */
  async deleteCustomer(id: string): Promise<void> {
    await api.delete(`${ENDPOINT}/${id}`);
  },
};
