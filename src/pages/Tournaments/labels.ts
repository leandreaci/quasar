import type { Rarity } from '../../components/ui';
import type { TournamentFormat, TournamentStatus, TournamentType } from '../../types/tournament';

export const FORMAT_LABEL: Record<TournamentFormat, string> = {
  cEDH: 'cEDH',
  'commander-500': 'Commander 500',
  standard: 'Standard',
  modern: 'Modern',
  legacy: 'Legacy',
};

export const TYPE_LABEL: Record<TournamentType, string> = {
  swiss: 'Suíço',
  'single-elimination': 'Eliminação simples',
};

export const STATUS: Record<TournamentStatus, { label: string; rarity: Rarity }> = {
  active: { label: 'Em andamento', rarity: 'mythic' },
  registration: { label: 'Inscrições abertas', rarity: 'uncommon' },
  finished: { label: 'Finalizado', rarity: 'common' },
};
