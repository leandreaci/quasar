import type { Customer } from '../types/customer';

/**
 * MOCK de clientes: os dados ficam no localStorage deste navegador.
 * Quando a API tiver o endpoint, troque o corpo dos métodos por chamadas
 * `api.get/post/put/delete` com as mesmas assinaturas, como em userService.
 */
const STORAGE_KEY = 'quasar_mock_customers';
const MOCK_DELAY = 300;

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, MOCK_DELAY));

// Dados corrompidos geram erro em vez de lista vazia, para que salvar não apague o que existe.
const read = (): Customer[] => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as Customer[];
const write = (customers: Customer[]) => localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));

export const customerService = {
  async getCustomers(): Promise<Customer[]> {
    await wait();
    return read();
  },

  async createCustomer(data: Omit<Customer, 'id'>): Promise<Customer> {
    await wait();
    const customer: Customer = { ...data, id: crypto.randomUUID() };
    write([...read(), customer]);
    return customer;
  },

  async updateCustomer(id: string, data: Omit<Customer, 'id'>): Promise<Customer> {
    await wait();
    const customers = read();
    if (!customers.some((c) => c.id === id)) throw new Error('Cliente não encontrado');
    const updated: Customer = { ...data, id };
    write(customers.map((c) => (c.id === id ? updated : c)));
    return updated;
  },

  async deleteCustomer(id: string): Promise<void> {
    await wait();
    write(read().filter((c) => c.id !== id));
  },
};
