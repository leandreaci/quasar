import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { useForm, type Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { tournamentService } from '../../services/tournamentService';
import type { Tournament, TournamentFormat, TournamentType } from '../../types/tournament';
import { useToast } from '../../hooks/useToast';
import { EmptyState, Field, Gem, Icon, ListSkeleton, LoadError, PageHeader, PanelHeading, SealedPanel, Stat, Stats, Toast } from '../../components/ui';
import { buttonClass, inputClass } from '../../components/ui/styles';
import { FORMAT_LABEL, STATUS, TYPE_LABEL } from './labels';

const schema = yup.object({
  name: yup.string().required('Informe o nome do torneio').min(3, 'Use pelo menos 3 caracteres'),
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
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const { toast, showToast } = useToast();

  const { register, handleSubmit, formState: { errors } } = useForm<TournamentFormData>({
    resolver: yupResolver(schema) as unknown as Resolver<TournamentFormData>,
    defaultValues: { name: '', format: 'cEDH', type: 'swiss' },
  });

  useEffect(() => {
    let active = true;
    tournamentService.getTournaments()
      .then((data) => {
        if (!active) return;
        setTournaments(data);
        setStatus('ready');
      })
      .catch((e) => {
        console.error('Error fetching tournaments:', e);
        if (active) setStatus('error');
      });
    return () => { active = false; };
  }, [reloadKey]);

  const onSubmit = async (data: TournamentFormData) => {
    setSaving(true);
    try {
      const created = await tournamentService.createTournament({ ...data, date: new Date().toLocaleDateString('pt-BR') });
      navigate(`/torneios/${created.id}`);
    } catch (e) {
      console.error('Error creating tournament:', e);
      showToast('Não foi possível criar o torneio. Tente de novo.', 'error');
      setSaving(false);
    }
  };

  const countOf = (s: Tournament['status']) => tournaments.filter((t) => t.status === s).length;

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <Toast toast={toast} />
      <PageHeader title="Torneios" description="Inscrições, pareamentos e classificação.">
        {status === 'ready' && (
          <Stats>
            <Stat label="Em andamento">{countOf('active')}</Stat>
            <Stat label="Inscrições abertas">{countOf('registration')}</Stat>
            <Stat label="Finalizados">{countOf('finished')}</Stat>
          </Stats>
        )}
      </PageHeader>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-8 items-start">
        <section aria-label="Lista de torneios" className="min-w-0">
          {status === 'loading' && <ListSkeleton label="Carregando torneios" />}
          {status === 'error' && <LoadError message="Não foi possível carregar os torneios." onRetry={() => { setStatus('loading'); setReloadKey((k) => k + 1); }} />}
          {status === 'ready' && tournaments.length === 0 && (
            <EmptyState title="Nenhum torneio ainda.">Crie o primeiro e inscreva os jogadores em seguida.</EmptyState>
          )}
          {status === 'ready' && tournaments.length > 0 && (
            <ul className="divide-y divide-line-soft border-y border-line">
              {tournaments.map((t) => (
                <li key={t.id}>
                  <Link to={`/torneios/${t.id}`} className="flex items-center gap-4 px-2 py-4 hover:bg-surface transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold break-words">{t.name}</p>
                      <p className="text-xs text-muted mt-1">
                        {FORMAT_LABEL[t.format]} · {TYPE_LABEL[t.type]} · {t.players.length} {t.players.length === 1 ? 'jogador' : 'jogadores'} · {t.date}
                      </p>
                      <p className="sm:hidden mt-2 text-sm flex items-center gap-2"><Gem rarity={STATUS[t.status].rarity} />{STATUS[t.status].label}</p>
                    </div>
                    <span className="hidden sm:flex items-center gap-2.5 text-sm">
                      <Gem rarity={STATUS[t.status].rarity} />
                      {STATUS[t.status].label}{t.status === 'active' && `, rodada ${t.currentRound}`}
                    </span>
                    <Icon name="fa-chevron-right" className="text-faint text-sm" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <SealedPanel>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <PanelHeading title="Novo torneio" description="Os jogadores são inscritos no próximo passo." />
            <Field label="Nome" error={errors.name?.message}>
              <input type="text" {...register('name')} placeholder="Ex.: FNM Commander Void" aria-invalid={!!errors.name} className={inputClass(!!errors.name)} />
            </Field>
            <Field label="Formato">
              <select {...register('format')} className={inputClass()}>
                <option value="cEDH">cEDH (mesas de 3 ou 4)</option>
                <option value="commander-500">Commander 500 (mesas de 3 ou 4)</option>
                <option value="standard">Standard (1 contra 1)</option>
                <option value="modern">Modern (1 contra 1)</option>
                <option value="legacy">Legacy (1 contra 1)</option>
              </select>
            </Field>
            <Field label="Rodadas">
              <select {...register('type')} className={inputClass()}>
                <option value="swiss">Suíço</option>
                <option value="single-elimination">Eliminação simples (mata-mata)</option>
              </select>
            </Field>
            <div className="pt-2">
              <button type="submit" disabled={saving} className={buttonClass('primary', 'lg')}>{saving ? 'Criando…' : 'Criar torneio'}</button>
            </div>
          </form>
        </SealedPanel>
      </div>
    </div>
  );
}
