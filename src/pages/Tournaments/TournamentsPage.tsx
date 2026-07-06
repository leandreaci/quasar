import { useState, useEffect } from 'react';
import { useNavigate, NavLink } from 'react-router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { tournamentService } from '../../services/tournamentService';
import { type Tournament, type TournamentFormat, type TournamentType } from '../../types/tournament';

const schema = yup.object({
  name: yup.string().required('Nome do torneio é obrigatório').min(3, 'Mínimo de 3 caracteres'),
  format: yup.string().oneOf(['cEDH', 'commander-500', 'standard', 'modern', 'legacy']).required(),
  type: yup.string().oneOf(['swiss', 'single-elimination']).required(),
}).required();

interface TournamentFormData {
  name: string;
  format: TournamentFormat;
  type: TournamentType;
}

export default function TournamentsPage() {
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TournamentFormData>({
    resolver: yupResolver(schema) as any,
    defaultValues: {
      name: '',
      format: 'cEDH',
      type: 'swiss',
    },
  });

  const fetchTournaments = async () => {
    try {
      const data = await tournamentService.getTournaments();
      setTournaments(data);
    } catch (e) {
      console.error('Error fetching tournaments:', e);
    }
  };

  useEffect(() => {
    fetchTournaments();
  }, []);

  const onSubmit = async (data: TournamentFormData) => {
    setLoading(true);
    try {
      const newT = await tournamentService.createTournament({
        name: data.name,
        format: data.format,
        type: data.type,
        date: new Date().toLocaleDateString('pt-BR'),
      });
      reset();
      await fetchTournaments();
      navigate(`/torneios/${newT.id}`);
    } catch (e) {
      console.error('Error creating tournament:', e);
    } finally {
      setLoading(false);
    }
  };

  const getFormatBadgeColor = (format: TournamentFormat) => {
    switch (format) {
      case 'cEDH': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'commander-500': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'standard': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'modern': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'legacy': return 'bg-amber-100 text-amber-800 border-amber-200';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'registration':
        return (
          <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 border border-blue-100 tracking-wider">
            Inscrições
          </span>
        );
      case 'active':
        return (
          <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 border border-amber-100 tracking-wider animate-pulse">
            Em Andamento
          </span>
        );
      case 'finished':
        return (
          <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 tracking-wider">
            Finalizado
          </span>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="border-b border-purple-100 pb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-purple-900 tracking-tight flex items-center gap-3">
            <i className="fa-solid fa-trophy text-purple-600"></i>
            Torneios Quasar
          </h1>
          <p className="text-slate-500 text-sm">Gerencie torneios de Magic: The Gathering, pareamentos e classificações.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Tournaments List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-purple-50/20 border-b border-slate-100">
              <h3 className="text-xs font-black text-purple-900 uppercase tracking-widest">Torneios Ativos e Recentes</h3>
            </div>
            
            <div className="divide-y divide-slate-100">
              {tournaments.length === 0 ? (
                <div className="p-16 text-center">
                  <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fa-solid fa-trophy text-purple-200 text-2xl"></i>
                  </div>
                  <p className="text-slate-400 text-sm font-medium">Nenhum torneio cadastrado.</p>
                </div>
              ) : (
                tournaments.map((t) => (
                  <NavLink
                    key={t.id}
                    to={`/torneios/${t.id}`}
                    className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-purple-50/10 transition-colors group gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-3">
                        <span className="font-extrabold text-slate-800 text-base group-hover:text-purple-900 transition-colors">
                          {t.name}
                        </span>
                        {getStatusBadge(t.status)}
                      </div>
                      <div className="flex items-center gap-4 text-xs font-medium text-slate-400">
                        <span>{t.date}</span>
                        <span>•</span>
                        <span>{t.players.length} Jogadores</span>
                        {t.status === 'active' && (
                          <>
                            <span>•</span>
                            <span className="text-purple-600 font-bold">Rodada {t.currentRound}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-black border uppercase px-2.5 py-1 rounded-full ${getFormatBadgeColor(t.format)} tracking-wider`}>
                        {t.format}
                      </span>
                      <span className="text-[10px] font-black bg-slate-50 text-slate-500 uppercase px-2.5 py-1 rounded-full border border-slate-100 tracking-wider">
                        {t.type === 'swiss' ? 'Suíço' : 'Mata-Mata'}
                      </span>
                      <i className="fa-solid fa-chevron-right text-slate-300 group-hover:translate-x-1 transition-transform ml-2"></i>
                    </div>
                  </NavLink>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Create Tournament Sidebar Card */}
        <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-slate-200 shadow-xl shadow-purple-900/5 h-fit space-y-6">
          <div>
            <h3 className="text-sm font-black text-purple-950 uppercase tracking-wider mb-1">Configurar Torneio</h3>
            <p className="text-slate-400 text-xs font-medium">Inicie uma nova chave de pareamento de MTG.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-black text-purple-900 uppercase tracking-wider">Nome do Evento</label>
              <input
                type="text"
                {...register('name')}
                placeholder="Ex: FNM Commander Void"
                className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-bold ${errors.name ? 'border-rose-500' : 'border-slate-200'}`}
              />
              {errors.name && <p className="text-[10px] text-rose-500 font-bold uppercase">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-purple-900 uppercase tracking-wider">Formato MTG</label>
              <select
                {...register('format')}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-bold"
              >
                <option value="cEDH">cEDH (Multiplayer)</option>
                <option value="commander-500">Commander 500 (Multiplayer)</option>
                <option value="standard">Standard (1v1)</option>
                <option value="modern">Modern (1v1)</option>
                <option value="legacy">Legacy (1v1)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-purple-900 uppercase tracking-wider">Modelo de Rodadas</label>
              <select
                {...register('type')}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-bold"
              >
                <option value="swiss">Rodadas Suíças</option>
                <option value="single-elimination">Eliminação Simples (Mata-Mata)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-black py-3.5 rounded-xl transition-all shadow-xl shadow-purple-100 active:scale-[0.98] text-xs uppercase tracking-widest mt-4 cursor-pointer flex items-center justify-center gap-2"
            >
              <i className="fa-solid fa-plus text-xs"></i>
              {loading ? 'Criando...' : 'Iniciar Configuração'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
