import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { tournamentService } from '../../services/tournamentService';
import { type Tournament } from '../../types/tournament';
import { Tabs } from '@base-ui/react';

export default function TournamentDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [activeTab, setActiveTab] = useState('pairings');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchTournament = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await tournamentService.getTournamentById(id);
      setTournament(data);
    } catch (e) {
      console.error('Error fetching tournament details:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTournament();
  }, [id]);

  const handleAddPlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !newPlayerName.trim()) return;
    setActionLoading(true);
    try {
      const updated = await tournamentService.addPlayer(id, newPlayerName.trim());
      setTournament(updated);
      setNewPlayerName('');
    } catch (err) {
      console.error('Error adding player:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemovePlayer = async (playerId: string) => {
    if (!id) return;
    setActionLoading(true);
    try {
      const updated = await tournamentService.removePlayer(id, playerId);
      setTournament(updated);
    } catch (err) {
      console.error('Error removing player:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleStartTournament = async () => {
    if (!id || !tournament) return;
    if (tournament.players.length < 2) return alert('É necessário ao menos 2 jogadores.');
    setActionLoading(true);
    try {
      const updated = await tournamentService.startTournament(id);
      setTournament(updated);
    } catch (err) {
      console.error('Error starting tournament:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReportResult = async (table: number, winnerId: string | 'draw') => {
    if (!id || !tournament) return;
    setActionLoading(true);
    try {
      const updated = await tournamentService.reportMatch(id, tournament.currentRound, table, winnerId);
      setTournament(updated);
    } catch (err) {
      console.error('Error reporting match:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleNextRound = async () => {
    if (!id) return;
    setActionLoading(true);
    try {
      const updated = await tournamentService.nextRound(id);
      setTournament(updated);
      setActiveTab('pairings');
    } catch (err) {
      console.error('Error starting next round:', err);
      alert('Erro ao gerar próxima rodada. Verifique se todos os resultados foram inseridos.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleFinishTournament = async () => {
    if (!id) return;
    setActionLoading(true);
    try {
      const updated = await tournamentService.finishTournament(id);
      setTournament(updated);
    } catch (err) {
      console.error('Error finishing tournament:', err);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading && !tournament) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <i className="fa-solid fa-spinner fa-spin text-purple-600 text-3xl"></i>
        <p className="text-slate-400 font-medium text-sm">Carregando detalhes do torneio...</p>
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="text-center p-16 bg-white rounded-3xl border border-slate-200 shadow-sm max-w-xl mx-auto mt-12">
        <i className="fa-solid fa-triangle-exclamation text-rose-500 text-4xl mb-4"></i>
        <h3 className="font-extrabold text-slate-800 text-lg mb-2">Torneio não encontrado</h3>
        <button onClick={() => navigate('/torneios')} className="bg-purple-600 text-white font-bold py-2.5 px-6 rounded-xl hover:bg-purple-700 transition-colors text-xs uppercase tracking-widest cursor-pointer mt-4">
          Voltar para Torneios
        </button>
      </div>
    );
  }

  const currentRoundObj = tournament.rounds.find(r => r.roundNumber === tournament.currentRound);
  const allMatchesReported = currentRoundObj?.pairings.every(p => p.reported) ?? false;

  // Sorting players for standings
  const standings = [...tournament.players].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.wins !== a.wins) return b.wins - a.wins;
    if (b.draws !== a.draws) return b.draws - a.draws;
    return a.losses - b.losses; // Less losses is better
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div className="border-b border-purple-100 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/torneios')}
            className="h-10 w-10 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-purple-600 hover:border-purple-200 transition-all shadow-sm cursor-pointer"
          >
            <i className="fa-solid fa-arrow-left text-sm"></i>
          </button>
          <div>
            <h1 className="text-2xl font-black text-purple-900 tracking-tight flex items-center gap-2.5">
              {tournament.name}
            </h1>
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mt-0.5">
              {tournament.format} • {tournament.type === 'swiss' ? 'Suíço' : 'Mata-Mata'} • {tournament.date}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {tournament.status === 'registration' && (
            <button
              onClick={handleStartTournament}
              disabled={actionLoading || tournament.players.length < 2}
              className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-black py-2.5 px-5 rounded-xl text-xs uppercase tracking-widest transition-all shadow-lg shadow-purple-100 flex items-center gap-2 cursor-pointer"
            >
              <i className="fa-solid fa-play"></i>
              Iniciar Torneio
            </button>
          )}

          {tournament.status === 'active' && (
            <>
              {allMatchesReported ? (
                <button
                  onClick={handleNextRound}
                  disabled={actionLoading}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-black py-2.5 px-5 rounded-xl text-xs uppercase tracking-widest transition-all shadow-lg shadow-emerald-100 flex items-center gap-2 cursor-pointer"
                >
                  <i className="fa-solid fa-forward"></i>
                  Gerar Próxima Rodada
                </button>
              ) : (
                <button
                  disabled
                  className="bg-slate-100 border border-slate-200 text-slate-400 font-black py-2.5 px-5 rounded-xl text-xs uppercase tracking-widest flex items-center gap-2"
                  title="Aguardando os resultados de todas as mesas"
                >
                  <i className="fa-solid fa-hourglass-half"></i>
                  Mesa pendente
                </button>
              )}

              <button
                onClick={handleFinishTournament}
                disabled={actionLoading}
                className="bg-slate-800 hover:bg-slate-900 text-white font-black py-2.5 px-5 rounded-xl text-xs uppercase tracking-widest transition-all flex items-center gap-2 cursor-pointer"
              >
                <i className="fa-solid fa-flag-checkered"></i>
                Finalizar Torneio
              </button>
            </>
          )}

          {tournament.status === 'finished' && (
            <span className="bg-slate-100 text-slate-700 font-black py-2 px-4 rounded-xl text-xs uppercase tracking-wider border border-slate-200 flex items-center gap-2">
              <i className="fa-solid fa-trophy text-amber-500"></i>
              Torneio Concluído
            </span>
          )}
        </div>
      </div>

      {/* 1. Registration Phase View */}
      {tournament.status === 'registration' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Add Player Box */}
          <div className="md:col-span-1 bg-white p-6 rounded-3xl border border-slate-200 shadow-xl shadow-purple-900/5 h-fit space-y-4">
            <div>
              <h3 className="text-sm font-black text-purple-950 uppercase tracking-wider">Adicionar Jogadores</h3>
              <p className="text-slate-400 text-xs font-medium">Cadastre os participantes do evento.</p>
            </div>
            
            <form onSubmit={handleAddPlayer} className="flex gap-2">
              <input
                type="text"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                placeholder="Nome do Jogador"
                disabled={actionLoading}
                className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-xs font-bold"
              />
              <button 
                type="submit"
                disabled={actionLoading || !newPlayerName.trim()}
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center cursor-pointer"
              >
                <i className="fa-solid fa-user-plus"></i>
              </button>
            </form>
          </div>

          {/* Players List */}
          <div className="md:col-span-2 bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="px-6 py-4 bg-purple-50/20 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xs font-black text-purple-900 uppercase tracking-widest">Inscritos ({tournament.players.length})</h3>
            </div>

            <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
              {tournament.players.length === 0 ? (
                <div className="p-16 text-center">
                  <i className="fa-solid fa-users text-slate-200 text-3xl mb-3"></i>
                  <p className="text-slate-400 text-xs font-medium">Nenhum jogador inscrito neste torneio.</p>
                </div>
              ) : (
                tournament.players.map((player) => (
                  <div key={player.id} className="px-6 py-3.5 flex items-center justify-between group hover:bg-purple-50/10 transition-colors">
                    <span className="font-bold text-slate-800 text-sm group-hover:text-purple-900 transition-colors">{player.name}</span>
                    <button
                      onClick={() => handleRemovePlayer(player.id)}
                      disabled={actionLoading}
                      className="text-xs h-8 w-8 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 transition-colors cursor-pointer flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100"
                    >
                      <i className="fa-solid fa-trash-can"></i>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. Active or Finished Tournament Views */}
      {(tournament.status === 'active' || tournament.status === 'finished') && (
        <div className="space-y-6">
          <Tabs.Root value={activeTab} onValueChange={setActiveTab} className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <Tabs.List className="flex border-b border-slate-200 bg-purple-50/30 p-1.5 gap-2">
              <Tabs.Tab
                value="pairings"
                className="flex-1 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-slate-500 data-[selected]:text-purple-700 data-[selected]:bg-white data-[selected]:shadow-sm rounded-xl transition-all cursor-pointer text-center"
              >
                <i className="fa-solid fa-network-wired mr-2"></i>
                Pareamento (Rodada {tournament.currentRound})
              </Tabs.Tab>
              <Tabs.Tab
                value="standings"
                className="flex-1 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-slate-500 data-[selected]:text-purple-700 data-[selected]:bg-white data-[selected]:shadow-sm rounded-xl transition-all cursor-pointer text-center"
              >
                <i className="fa-solid fa-list-ol mr-2"></i>
                Tabela de Classificação
              </Tabs.Tab>
            </Tabs.List>

            {/* Pairings Tab */}
            <Tabs.Panel value="pairings" className="p-6 space-y-6">
              {currentRoundObj ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {currentRoundObj.pairings.map((p) => {
                    const isBye = p.isBye;
                    
                    return (
                      <div 
                        key={p.table} 
                        className={`p-5 rounded-2xl border transition-all ${p.reported ? 'bg-slate-50/50 border-slate-200' : 'bg-white border-purple-100 shadow-sm hover:shadow-md'}`}
                      >
                        <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-2">
                          <span className="text-xs font-black text-purple-950 uppercase tracking-widest">
                            {isBye ? 'Folga (BYE)' : `Mesa ${p.table}`}
                          </span>
                          {p.reported ? (
                            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-500 rounded-md">
                              Reportado
                            </span>
                          ) : (
                            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 bg-purple-50 border border-purple-100 text-purple-600 rounded-md animate-pulse">
                              Pendente
                            </span>
                          )}
                        </div>

                        {/* Players list at this table */}
                        <div className="space-y-2">
                          {p.players.map((playerId) => {
                            const name = tournament.players.find(x => x.id === playerId)?.name ?? 'Desconhecido';
                            const points = tournament.players.find(x => x.id === playerId)?.points ?? 0;
                            const isWinner = p.winner === playerId;
                            
                            return (
                              <div key={playerId} className="flex justify-between items-center py-2 px-3 bg-slate-50 rounded-xl">
                                <span className={`text-xs font-bold ${isWinner ? 'text-purple-900' : 'text-slate-700'}`}>
                                  {name}
                                </span>
                                <div className="flex items-center gap-3">
                                  <span className="text-[10px] font-bold text-slate-400">({points} Pts)</span>
                                  {isWinner && (
                                    <span className="text-xs text-amber-500 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-full font-black text-[9px] uppercase tracking-wider">
                                      Vencedor
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                          
                          {p.isDraw && (
                            <div className="text-center py-1 bg-slate-100 text-slate-500 rounded-xl text-[10px] font-black uppercase tracking-wider">
                              Resultado: Empate
                            </div>
                          )}
                        </div>

                        {/* Reporting Tools */}
                        {!isBye && tournament.status === 'active' && (
                          <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest w-full mb-1">Declarar Vencedor:</span>
                            {p.players.map((pId) => {
                              const name = tournament.players.find(x => x.id === pId)?.name ?? 'Desconhecido';
                              return (
                                <button
                                  key={pId}
                                  onClick={() => handleReportResult(p.table, pId)}
                                  disabled={actionLoading}
                                  className={`px-3 py-1.5 rounded-lg border text-xs font-black transition-all cursor-pointer ${p.winner === pId ? 'bg-purple-600 text-white border-purple-700' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'}`}
                                >
                                  {name}
                                </button>
                              );
                            })}
                            
                            <button
                              onClick={() => handleReportResult(p.table, 'draw')}
                              disabled={actionLoading}
                              className={`px-3 py-1.5 rounded-lg border text-xs font-black transition-all cursor-pointer ${p.isDraw ? 'bg-purple-600 text-white border-purple-700' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'}`}
                            >
                              Empate
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-16 text-center">
                  <i className="fa-solid fa-network-wired text-slate-200 text-3xl mb-3"></i>
                  <p className="text-slate-400 text-xs font-medium">Nenhum pareamento disponível para esta rodada.</p>
                </div>
              )}
            </Tabs.Panel>

            {/* Standings Tab */}
            <Tabs.Panel value="standings" className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-purple-50/20 border-b border-slate-100">
                      <th className="px-6 py-4 text-[10px] font-black text-purple-900 uppercase tracking-widest w-12 text-center">Pos</th>
                      <th className="px-6 py-4 text-[10px] font-black text-purple-900 uppercase tracking-widest">Jogador</th>
                      <th className="px-6 py-4 text-[10px] font-black text-purple-900 uppercase tracking-widest text-center w-24">Pontos</th>
                      <th className="px-6 py-4 text-[10px] font-black text-purple-900 uppercase tracking-widest text-center w-16">V</th>
                      <th className="px-6 py-4 text-[10px] font-black text-purple-900 uppercase tracking-widest text-center w-16">D</th>
                      <th className="px-6 py-4 text-[10px] font-black text-purple-900 uppercase tracking-widest text-center w-16">E</th>
                      <th className="px-6 py-4 text-[10px] font-black text-purple-900 uppercase tracking-widest text-center w-16">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {standings.map((player, index) => {
                      const isPodium = index < 3;
                      const podiumColors = [
                        'text-amber-500 bg-amber-50 border-amber-100', // 1st
                        'text-slate-500 bg-slate-50 border-slate-100', // 2nd
                        'text-orange-500 bg-orange-50 border-orange-100' // 3rd
                      ];
                      
                      return (
                        <tr key={player.id} className="hover:bg-purple-50/10 transition-colors">
                          <td className="px-6 py-4 text-center">
                            {isPodium ? (
                              <span className={`h-6 w-6 rounded-full border text-[11px] font-black flex items-center justify-center mx-auto ${podiumColors[index]}`}>
                                {index + 1}
                              </span>
                            ) : (
                              <span className="text-[11px] text-slate-400 font-bold">{index + 1}</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-extrabold text-slate-800 text-sm">{player.name}</span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="font-black text-slate-900 text-sm">{player.points}</span>
                          </td>
                          <td className="px-6 py-4 text-center font-bold text-slate-600 text-xs">{player.wins}</td>
                          <td className="px-6 py-4 text-center font-bold text-slate-600 text-xs">{player.losses}</td>
                          <td className="px-6 py-4 text-center font-bold text-slate-600 text-xs">{player.draws}</td>
                          <td className="px-6 py-4 text-center">
                            {player.dropped ? (
                              <span className="text-[9px] font-black uppercase bg-rose-50 text-rose-600 px-2 py-0.5 rounded-full border border-rose-100 tracking-wider">
                                Drop
                              </span>
                            ) : (
                              <span className="text-[9px] font-black uppercase bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full border border-emerald-100 tracking-wider">
                                Ativo
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Tabs.Panel>
          </Tabs.Root>
        </div>
      )}
    </div>
  );
}
