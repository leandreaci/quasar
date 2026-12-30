export interface Customer {
  id: string;
  name: string;
  /** Vazio só em quem foi cadastrado antes de o campo ser obrigatório. */
  email: string;
  /** Somente dígitos, com DDD. A máscara é aplicada na exibição. */
  phone: string;
  /** Identificador do cliente na Liga, para integrações. Na tela aparece como "Nick na Liga". */
  ligaId: string;
  /** Último saldo consultado na LigaMagic; nulo se ainda não houve consulta. */
  ligaCredit: number | null;
  /** Quando o saldo da LigaMagic foi consultado. */
  ligaCreditAt: string | null;
  address: string;
  /** Saldo de crédito da loja. */
  credit: number;
}

export type CustomerInput = Omit<Customer, 'id' | 'credit' | 'ligaCredit' | 'ligaCreditAt'>;
