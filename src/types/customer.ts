export interface Customer {
  id: string;
  name: string;
  /** Somente dígitos, com DDD. A máscara é aplicada na exibição. */
  phone: string;
  address: string;
  /** Saldo de crédito da loja. */
  credit: number;
}

export type CustomerInput = Omit<Customer, 'id' | 'credit'>;
