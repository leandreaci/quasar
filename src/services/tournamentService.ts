import { type Tournament, type Player, type Round, type Pairing } from '../types/tournament';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const getTableSizes = (numPlayers: number): number[] => {
  if (numPlayers < 3) return [numPlayers];
  if (numPlayers === 3) return [3];
  if (numPlayers === 4) return [4];
  if (numPlayers === 5) return [4]; // 1 bye required
  if (numPlayers === 6) return [3, 3];
  if (numPlayers === 7) return [4, 3];
  if (numPlayers === 8) return [4, 4];
  
  const remainder = numPlayers % 4;
  if (remainder === 0) return Array(numPlayers / 4).fill(4);
  if (remainder === 3) return [...Array(Math.floor(numPlayers / 4)).fill(4), 3];
  if (remainder === 2) return [...Array(Math.floor(numPlayers / 4) - 1).fill(4), 3, 3];
  if (remainder === 1) return [...Array(Math.floor(numPlayers / 4) - 2).fill(4), 3, 3, 3];
  return [];
};

export const generatePairings = (players: Player[], isCommander: boolean, isSingleElim: boolean, currentRound: number, previousRound?: Round): Pairing[] => {
  const pairings: Pairing[] = [];
  
  // If Single Elimination, only winners of the previous round advance
  let eligiblePlayers = players.filter(p => !p.dropped);
  if (isSingleElim && currentRound > 1 && previousRound) {
    const winners = new Set<string>();
    previousRound.pairings.forEach(p => {
      if (p.winner && p.winner !== 'draw') {
        winners.add(p.winner);
      }
    });
    eligiblePlayers = eligiblePlayers.filter(p => winners.has(p.id));
  }

  if (eligiblePlayers.length === 0) return [];

  // Sort players by points descending (for Swiss) or randomly (first round of single elim)
  const sortedPlayers = [...eligiblePlayers];
  if (isSingleElim && currentRound === 1) {
    // Shuffle for first round of elimination
    sortedPlayers.sort(() => Math.random() - 0.5);
  } else {
    // Sort by points descending
    sortedPlayers.sort((a, b) => b.points - a.points);
  }

  let pool = [...sortedPlayers];

  if (isCommander) {
    // Commander Multi-player pairings (tables of 4 and 3)
    // Check if we need a bye (pool size < 3 or pool size == 5)
    if (pool.length === 5 || pool.length < 3) {
      let byeIndex = pool.length - 1;
      for (let i = pool.length - 1; i >= 0; i--) {
        if (pool[i].byes === 0) {
          byeIndex = i;
          break;
        }
      }
      const byePlayer = pool[byeIndex];
      pool.splice(byeIndex, 1);
      
      pairings.push({
        table: 0,
        players: [byePlayer.id],
        winner: byePlayer.id,
        isBye: true,
        reported: true
      });
    }

    const sizes = getTableSizes(pool.length);
    let tableNum = 1;

    for (const size of sizes) {
      if (pool.length === 0) break;

      const tablePlayers: string[] = [];
      const p1 = pool.shift()!;
      tablePlayers.push(p1.id);

      for (let s = 1; s < size; s++) {
        if (pool.length === 0) break;
        
        let bestOpponentIndex = 0;
        let leastRepeats = Infinity;

        for (let i = 0; i < pool.length; i++) {
          const candidate = pool[i];
          let repeats = 0;
          for (const tId of tablePlayers) {
            const tPlayer = players.find(p => p.id === tId);
            if (tPlayer?.opponentsPlayed.includes(candidate.id)) {
              repeats++;
            }
          }
          if (repeats < leastRepeats) {
            leastRepeats = repeats;
            bestOpponentIndex = i;
          }
        }

        const opponent = pool.splice(bestOpponentIndex, 1)[0];
        tablePlayers.push(opponent.id);
      }

      pairings.push({
        table: tableNum++,
        players: tablePlayers,
        reported: false
      });
    }
  } else {
    // 1v1 formats (Standard, Modern, Legacy)
    // Check if we need a bye (odd pool size)
    if (pool.length % 2 !== 0) {
      let byeIndex = pool.length - 1;
      for (let i = pool.length - 1; i >= 0; i--) {
        if (pool[i].byes === 0) {
          byeIndex = i;
          break;
        }
      }
      const byePlayer = pool[byeIndex];
      pool.splice(byeIndex, 1);

      pairings.push({
        table: 0,
        players: [byePlayer.id],
        winner: byePlayer.id,
        isBye: true,
        reported: true
      });
    }

    let tableNum = 1;
    while (pool.length > 0) {
      const p1 = pool.shift()!;
      let bestOpponentIndex = 0;

      for (let i = 0; i < pool.length; i++) {
        if (!p1.opponentsPlayed.includes(pool[i].id)) {
          bestOpponentIndex = i;
          break;
        }
      }

      const opponent = pool.splice(bestOpponentIndex, 1)[0];
      pairings.push({
        table: tableNum++,
        players: [p1.id, opponent.id],
        reported: false
      });
    }
  }

  return pairings;
};

export const tournamentService = {
  async getTournaments(): Promise<Tournament[]> {
    const response = await fetch(`${BASE_URL}/tournaments`);
    return response.json();
  },

  async getTournamentById(id: string): Promise<Tournament> {
    const response = await fetch(`${BASE_URL}/tournaments/${id}`);
    return response.json();
  },

  async createTournament(tournament: Omit<Tournament, 'id' | 'players' | 'rounds' | 'currentRound' | 'status'>): Promise<Tournament> {
    const newTournament: Tournament = {
      ...tournament,
      id: Math.random().toString(36).substring(2, 11),
      status: 'registration',
      currentRound: 0,
      players: [],
      rounds: []
    };

    const response = await fetch(`${BASE_URL}/tournaments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTournament)
    });

    return response.json();
  },

  async addPlayer(tournamentId: string, playerName: string): Promise<Tournament> {
    const tournament = await this.getTournamentById(tournamentId);
    if (tournament.status !== 'registration') {
      throw new Error('Tournament already started or finished');
    }

    const newPlayer: Player = {
      id: Math.random().toString(36).substring(2, 11),
      name: playerName,
      points: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      byes: 0,
      opponentsPlayed: [],
      dropped: false
    };

    tournament.players.push(newPlayer);

    const response = await fetch(`${BASE_URL}/tournaments/${tournamentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tournament)
    });

    return response.json();
  },

  async removePlayer(tournamentId: string, playerId: string): Promise<Tournament> {
    const tournament = await this.getTournamentById(tournamentId);
    
    if (tournament.status === 'registration') {
      // Completely remove player if tournament hasn't started yet
      tournament.players = tournament.players.filter(p => p.id !== playerId);
    } else {
      // Mark as dropped if active
      const player = tournament.players.find(p => p.id === playerId);
      if (player) player.dropped = true;
    }

    const response = await fetch(`${BASE_URL}/tournaments/${tournamentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tournament)
    });

    return response.json();
  },

  async startTournament(tournamentId: string): Promise<Tournament> {
    const tournament = await this.getTournamentById(tournamentId);
    if (tournament.players.length < 2) {
      throw new Error('Must have at least 2 players to start a tournament');
    }

    tournament.status = 'active';
    tournament.currentRound = 1;
    
    // Generate Round 1 pairings
    const isCommander = tournament.format === 'cEDH' || tournament.format === 'commander-500';
    const isSingleElim = tournament.type === 'single-elimination';
    const firstRoundPairings = generatePairings(tournament.players, isCommander, isSingleElim, 1);
    
    // If there was a bye, credit the points immediately
    firstRoundPairings.forEach(p => {
      if (p.isBye) {
        const pId = p.players[0];
        const player = tournament.players.find(x => x.id === pId);
        if (player) {
          player.points += 3;
          player.wins += 1;
          player.byes += 1;
        }
      }
    });

    const newRound: Round = {
      roundNumber: 1,
      pairings: firstRoundPairings,
      status: 'pending'
    };

    tournament.rounds.push(newRound);

    const response = await fetch(`${BASE_URL}/tournaments/${tournamentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tournament)
    });

    return response.json();
  },

  async reportMatch(tournamentId: string, roundNumber: number, table: number, winnerId: string | 'draw'): Promise<Tournament> {
    const tournament = await this.getTournamentById(tournamentId);
    const round = tournament.rounds.find(r => r.roundNumber === roundNumber);
    if (!round) throw new Error('Round not found');

    const pairing = round.pairings.find(p => p.table === table);
    if (!pairing) throw new Error('Table pairing not found');

    // Revert previous points from this table if it was already reported
    if (pairing.reported) {
      const prevWinner = pairing.winner;
      if (prevWinner === 'draw') {
        pairing.players.forEach(pId => {
          const player = tournament.players.find(x => x.id === pId);
          if (player) {
            player.points = Math.max(0, player.points - 1);
            player.draws = Math.max(0, player.draws - 1);
          }
        });
      } else if (prevWinner) {
        // Revert winner
        const winner = tournament.players.find(x => x.id === prevWinner);
        if (winner) {
          winner.points = Math.max(0, winner.points - 3);
          winner.wins = Math.max(0, winner.wins - 1);
        }
        // Revert losers
        pairing.players.forEach(pId => {
          if (pId !== prevWinner) {
            const loser = tournament.players.find(x => x.id === pId);
            if (loser) loser.losses = Math.max(0, loser.losses - 1);
          }
        });
      }
    }

    // Apply new points
    pairing.reported = true;
    pairing.winner = winnerId;
    pairing.isDraw = winnerId === 'draw';

    if (winnerId === 'draw') {
      pairing.players.forEach(pId => {
        const player = tournament.players.find(x => x.id === pId);
        if (player) {
          player.points += 1;
          player.draws += 1;
        }
      });
    } else {
      const winner = tournament.players.find(x => x.id === winnerId);
      if (winner) {
        winner.points += 3;
        winner.wins += 1;
      }
      pairing.players.forEach(pId => {
        if (pId !== winnerId) {
          const loser = tournament.players.find(x => x.id === pId);
          if (loser) {
            loser.losses += 1;
          }
        }
      });
    }

    // Check if all pairings in the round are reported
    const allReported = round.pairings.every(p => p.reported);
    if (allReported) {
      round.status = 'completed';
    }

    const response = await fetch(`${BASE_URL}/tournaments/${tournamentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tournament)
    });

    return response.json();
  },

  async nextRound(tournamentId: string): Promise<Tournament> {
    const tournament = await this.getTournamentById(tournamentId);
    const lastRound = tournament.rounds[tournament.rounds.length - 1];
    if (lastRound && lastRound.status !== 'completed') {
      throw new Error('All matches in current round must be reported before generating the next round');
    }

    // Update opponentsPlayed lists for all players based on the last round's pairings
    if (lastRound) {
      lastRound.pairings.forEach(p => {
        if (p.isBye) return;
        p.players.forEach(pId => {
          const player = tournament.players.find(x => x.id === pId);
          if (player) {
            const opponents = p.players.filter(oId => oId !== pId);
            player.opponentsPlayed = [...new Set([...player.opponentsPlayed, ...opponents])];
          }
        });
      });
    }

    const isCommander = tournament.format === 'cEDH' || tournament.format === 'commander-500';
    const isSingleElim = tournament.type === 'single-elimination';
    const nextRoundNumber = tournament.currentRound + 1;
    
    const nextRoundPairings = generatePairings(tournament.players, isCommander, isSingleElim, nextRoundNumber, lastRound);
    
    if (nextRoundPairings.length === 0) {
      // No players left to pair (common in single-elimination final)
      return this.finishTournament(tournamentId);
    }

    tournament.currentRound = nextRoundNumber;

    // Apply byes for next round
    nextRoundPairings.forEach(p => {
      if (p.isBye) {
        const pId = p.players[0];
        const player = tournament.players.find(x => x.id === pId);
        if (player) {
          player.points += 3;
          player.wins += 1;
          player.byes += 1;
        }
      }
    });

    const newRound: Round = {
      roundNumber: nextRoundNumber,
      pairings: nextRoundPairings,
      status: 'pending'
    };

    tournament.rounds.push(newRound);

    const response = await fetch(`${BASE_URL}/tournaments/${tournamentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tournament)
    });

    return response.json();
  },

  async finishTournament(tournamentId: string): Promise<Tournament> {
    const tournament = await this.getTournamentById(tournamentId);
    tournament.status = 'finished';

    const response = await fetch(`${BASE_URL}/tournaments/${tournamentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tournament)
    });

    return response.json();
  }
};
