export type StockCategory = 'Bebidas' | 'Acessórios' | 'Alimentos' | 'Suplementos' | 'Outros';

export const STOCK_CATEGORIES: StockCategory[] = ['Bebidas', 'Acessórios', 'Alimentos', 'Suplementos', 'Outros'];

/** Com esta quantidade ou menos, o item conta como estoque baixo. */
export const LOW_STOCK_THRESHOLD = 5;

/** Item persisted in the backend (mirrors ESTOQUE_CONVENIENCIA sheet inputs). */
export interface StockItem {
  id: string;
  name: string;
  category: StockCategory;
  unitCost: number;
  salePrice: number;
  initialQty: number;
  entriesQty: number;
  exitsQty: number;
}

/** Campos do cadastro; entradas e saídas mudam por movimento ou venda. */
export type StockItemInput = Omit<StockItem, 'id' | 'entriesQty' | 'exitsQty'>;

/** Item enriched with the computed columns of the sheet. */
export interface StockItemWithMetrics extends StockItem {
  grossMargin: number;       // Preço Venda - Custo
  marginPercent: number;     // Margem / Preço Venda
  currentStock: number;      // Inicial + Entradas - Saídas
  stockValue: number;        // Estoque Atual * Custo
}

export type StockMovementType = 'entry' | 'exit';
