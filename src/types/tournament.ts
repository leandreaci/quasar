export type TournamentFormat = 'cEDH' | 'commander-500' | 'standard' | 'modern' | 'legacy';
export type TournamentType = 'swiss' | 'single-elimination';
export type TournamentStatus = 'registration' | 'active' | 'finished';

export interface Player {
  id: string;
  name: string;
  points: number;
  wins: number;
  losses: number;
  draws: number;
  byes: number;
  opponentsPlayed: string[]; // List of opponent IDs to prevent repeat matches in Swiss rounds
  dropped: boolean;
}

export interface Pairing {
  table: number;
  players: string[]; // Array of player IDs (2 for 1v1, 3 or 4 for Commander, 1 for BYE)
  winner?: string; // Player ID of the winner, or 'draw'
  isDraw?: boolean;
  isBye?: boolean;
  reported?: boolean;
}

export interface Round {
  roundNumber: number;
  pairings: Pairing[];
  status: 'pending' | 'completed';
}

export interface Tournament {
  id: string;
  name: string;
  date: string;
  format: TournamentFormat;
  type: TournamentType;
  status: TournamentStatus;
  currentRound: number;
  players: Player[];
  rounds: Round[];
}
