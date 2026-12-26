export interface TabLine {
  itemId: string;
  /** Nome e preço do momento em que o item entrou: mudanças no Estoque não alteram a conta. */
  name: string;
  unitPrice: number;
  qty: number;
}

export interface TabPayment {
  cash: number;
  credit: number;
}

/** Comanda: o que o cliente consome na loja e paga no final. */
export interface Tab {
  id: string;
  /** Ausente quando a comanda foi aberta sem cadastro. */
  customerId?: string;
  customerName: string;
  lines: TabLine[];
  openedAt: string;
  closedAt?: string;
  payment?: TabPayment;
}
