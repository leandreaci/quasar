/** Movimento do crédito da loja: positivo adiciona, negativo usa. O saldo é a soma. */
export interface CreditMovement {
  id: number;
  customerId: number;
  amount: number;
  description: string;
  date: string;
}
