import type { TabStatus } from '../../types/tab';

/** A API usa os nomes em inglês; aqui fica o que aparece na tela. */
export const TAB_STATUS: Record<TabStatus, { label: string; plural: string; empty: string }> = {
  open: { label: 'Aberta', plural: 'Abertas', empty: 'Nenhuma comanda aberta.' },
  closed: { label: 'Fechada', plural: 'Fechadas', empty: 'Nenhuma comanda esperando pagamento.' },
  paid: { label: 'Paga', plural: 'Pagas', empty: 'Nenhuma comanda paga ainda.' },
};

export const TAB_STATUS_OPTIONS = (Object.keys(TAB_STATUS) as TabStatus[]).map((value) => ({ value, label: TAB_STATUS[value].plural }));
