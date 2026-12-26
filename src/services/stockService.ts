import type { StockItem, StockItemWithMetrics, StockMovementType } from '../types/stock';

/**
 * MOCK backend for the convenience stock (ESTOQUE_CONVENIENCIA).
 * Data is kept in localStorage to survive reloads. When the real API is ready,
 * replace the bodies below with `api.get/post/put/delete('/stock')` calls
 * (same signatures), like userService.
 */
const STORAGE_KEY = 'quasar_mock_stock';
const MOCK_DELAY = 300;

const SEED: StockItem[] = [
  { id: '1', name: 'Coca-Cola Lata 350ml', category: 'Bebidas', unitCost: 2.8, salePrice: 5.5, initialQty: 10, entriesQty: 24, exitsQty: 12 },
  { id: '2', name: 'Red Bull Energy Drink 250ml', category: 'Bebidas', unitCost: 6.5, salePrice: 11, initialQty: 6, entriesQty: 12, exitsQty: 5 },
  { id: '3', name: 'Monster Energy 473ml', category: 'Bebidas', unitCost: 6.2, salePrice: 10.5, initialQty: 8, entriesQty: 12, exitsQty: 4 },
  { id: '4', name: 'Água Mineral 500ml', category: 'Bebidas', unitCost: 1.1, salePrice: 3.5, initialQty: 12, entriesQty: 24, exitsQty: 10 },
  { id: '5', name: 'Dragon Shield Matte Black (100 un)', category: 'Acessórios', unitCost: 45, salePrice: 75, initialQty: 5, entriesQty: 10, exitsQty: 3 },
  { id: '6', name: 'Shield Transparente Inner (100 un)', category: 'Acessórios', unitCost: 12, salePrice: 22, initialQty: 10, entriesQty: 20, exitsQty: 8 },
  { id: '7', name: 'Pasta 9-Pocket Portfolio Ultimate Guard', category: 'Acessórios', unitCost: 65, salePrice: 110, initialQty: 2, entriesQty: 5, exitsQty: 1 },
];

const delay = <T,>(value: T): Promise<T> => new Promise((resolve) => setTimeout(() => resolve(value), MOCK_DELAY));

const read = (): StockItem[] => {
  if (typeof window === 'undefined') return [...SEED];
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED));
    return [...SEED];
  }
  try {
    return JSON.parse(raw) as StockItem[];
  } catch {
    return [...SEED];
  }
};

const write = (items: StockItem[]) => localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

/** Same formulas as the spreadsheet columns E, F, J and K. */
export const withMetrics = (item: StockItem): StockItemWithMetrics => {
  const grossMargin = item.salePrice - item.unitCost;
  const marginPercent = item.salePrice > 0 ? grossMargin / item.salePrice : 0;
  const currentStock = item.initialQty + item.entriesQty - item.exitsQty;
  return { ...item, grossMargin, marginPercent, currentStock, stockValue: currentStock * item.unitCost };
};

export const stockService = {
  async getItems(): Promise<StockItemWithMetrics[]> {
    return delay(read().map(withMetrics));
  },

  async createItem(item: Omit<StockItem, 'id'>): Promise<StockItemWithMetrics> {
    const items = read();
    const newItem: StockItem = { ...item, id: crypto.randomUUID() };
    write([...items, newItem]);
    return delay(withMetrics(newItem));
  },

  async updateItem(id: string, data: Partial<StockItem>): Promise<StockItemWithMetrics> {
    const items = read();
    const idx = items.findIndex((i) => i.id === id);
    if (idx === -1) throw new Error('Item não encontrado');
    items[idx] = { ...items[idx], ...data, id };
    write(items);
    return delay(withMetrics(items[idx]));
  },

  async deleteItem(id: string): Promise<void> {
    write(read().filter((i) => i.id !== id));
    await delay(undefined);
  },

  /** Registers an entry (purchase) or exit (sale) of units. */
  async registerMovement(id: string, type: StockMovementType, qty: number): Promise<StockItemWithMetrics> {
    const item = read().find((i) => i.id === id);
    if (!item) throw new Error('Item não encontrado');
    const current = withMetrics(item).currentStock;
    if (type === 'exit' && qty > current) throw new Error('Quantidade maior que o estoque atual');
    return this.updateItem(id, type === 'entry'
      ? { entriesQty: item.entriesQty + qty }
      : { exitsQty: item.exitsQty + qty });
  },

  /** Registers a multi-item sale atomically: validates every line before applying exits. */
  async registerSale(lines: { id: string; qty: number }[]): Promise<void> {
    const items = read();
    for (const line of lines) {
      const item = items.find((i) => i.id === line.id);
      if (!item) throw new Error('Item não encontrado');
      if (line.qty > withMetrics(item).currentStock) throw new Error(`Estoque insuficiente: ${item.name}`);
    }
    for (const line of lines) {
      const item = items.find((i) => i.id === line.id)!;
      item.exitsQty += line.qty;
    }
    write(items);
    await delay(undefined);
  },
};
