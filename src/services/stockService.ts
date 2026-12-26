import api from './api';
import type { StockItem, StockItemInput, StockItemWithMetrics, StockMovementType } from '../types/stock';

const ENDPOINT = '/stock';

/** Same formulas as the spreadsheet columns E, F, J and K. */
const withMetrics = (data: StockItem): StockItemWithMetrics => {
  // A API devolve ids numéricos; na tela eles são sempre texto.
  const item = { ...data, id: String(data.id) };
  const grossMargin = item.salePrice - item.unitCost;
  const marginPercent = item.salePrice > 0 ? grossMargin / item.salePrice : 0;
  const currentStock = item.initialQty + item.entriesQty - item.exitsQty;
  return { ...item, grossMargin, marginPercent, currentStock, stockValue: currentStock * item.unitCost };
};

export const stockService = {
  async getItems(): Promise<StockItemWithMetrics[]> {
    const response = await api.get<{ data: StockItem[] }>(ENDPOINT);
    return response.data.data.map(withMetrics);
  },

  async createItem(item: StockItemInput): Promise<StockItemWithMetrics> {
    const response = await api.post<{ data: StockItem }>(ENDPOINT, item);
    return withMetrics(response.data.data);
  },

  async updateItem(id: string, item: StockItemInput): Promise<StockItemWithMetrics> {
    const response = await api.put<{ data: StockItem }>(`${ENDPOINT}/${id}`, item);
    return withMetrics(response.data.data);
  },

  async deleteItem(id: string): Promise<void> {
    await api.delete(`${ENDPOINT}/${id}`);
  },

  /** Registers an entry (purchase) or exit of units. */
  async registerMovement(id: string, type: StockMovementType, qty: number): Promise<StockItemWithMetrics> {
    const response = await api.post<{ data: StockItem }>(`${ENDPOINT}/${id}/movement`, { type, qty });
    return withMetrics(response.data.data);
  },

  /** Venda no balcão: a API baixa o estoque e lança no caixa juntos, ou não muda nada. */
  async registerSale(lines: { id: string; qty: number }[]): Promise<void> {
    await api.post(`${ENDPOINT}/sale`, { lines });
  },
};
