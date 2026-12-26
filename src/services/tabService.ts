import api from './api';
import type { Tab, TabLine, TabPayment, TabStatus } from '../types/tab';
import { roundMoney } from '../utils/format';

const ENDPOINT = '/tab';

interface ApiTab {
  id: number;
  status: TabStatus;
  customerId: number | null;
  customerName: string;
  lines: (Omit<TabLine, 'itemId'> & { itemId: number })[];
  openedAt: string;
  closedAt: string | null;
  paidAt: string | null;
  payment: TabPayment | null;
}

/** A API devolve ids numéricos; na tela eles são sempre texto. */
const toTab = (data: ApiTab): Tab => ({
  ...data,
  id: String(data.id),
  customerId: data.customerId === null ? undefined : String(data.customerId),
  lines: data.lines.map((l) => ({ ...l, itemId: String(l.itemId) })),
  closedAt: data.closedAt ?? undefined,
  paidAt: data.paidAt ?? undefined,
  payment: data.payment ?? undefined,
});

export const tabTotal = (tab: Tab): number => roundMoney(tab.lines.reduce((acc, l) => acc + l.qty * l.unitPrice, 0));
export const tabSummary = (tab: Tab): string => tab.lines.map((l) => `${l.qty}× ${l.name}`).join(', ');

export const tabService = {
  /** Todas as que faltam pagar e as 200 pagas mais recentes. */
  async getTabs(): Promise<Tab[]> {
    const response = await api.get<{ data: ApiTab[] }>(ENDPOINT);
    return response.data.data.map(toTab);
  },

  /** Cada cliente cadastrado tem no máximo uma comanda sem pagar: se já houver, a API devolve ela. */
  async openTab(customer: { id?: string; name: string }): Promise<Tab> {
    const response = await api.post<{ data: ApiTab }>(ENDPOINT, customer.id ? { customerId: Number(customer.id) } : { name: customer.name });
    return toTab(response.data.data);
  },

  /** Soma ou tira unidades; a API acerta o estoque junto. */
  async changeItem(id: string, itemId: string, delta: number): Promise<void> {
    await api.post(`${ENDPOINT}/${id}/item`, { itemId: Number(itemId), delta });
  },

  /** Exclui a comanda aberta e devolve os itens ao estoque. */
  async cancelTab(id: string): Promise<void> {
    await api.delete(`${ENDPOINT}/${id}`);
  },

  /** Fecha a conta (não entram mais itens) ou reabre, enquanto não foi paga. */
  async setStatus(id: string, status: Exclude<TabStatus, 'paid'>): Promise<Tab> {
    const response = await api.put<{ data: ApiTab }>(`${ENDPOINT}/${id}/status`, { status });
    return toTab(response.data.data);
  },

  /**
   * Recebe a comanda fechada. Com crédito, usa o saldo até onde der e o resto é dinheiro.
   * `cash` é o valor mostrado na tela: se a conta mudou em outro aparelho, a API recusa.
   */
  async payTab(id: string, useCredit: boolean, cash: number): Promise<void> {
    await api.post(`${ENDPOINT}/${id}/pay`, { useCredit, cash });
  },
};
