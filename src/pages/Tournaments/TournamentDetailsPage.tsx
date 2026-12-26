import { useState, useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router';
import { Tabs } from '@base-ui/react';
import { isAxiosError } from 'axios';
import { tournamentService } from '../../services/tournamentService';
import type { Tournament } from '../../types/tournament';
import { useToast } from '../../hooks/useToast';
import { EmptyState, Field, Gem, Icon, ListSkeleton, LoadError, PageHeader, PanelHeading, SealedPanel, Toast } from '../../components/ui';
import { buttonClass, iconButtonClass, inputClass } from '../../components/ui/styles';
import { FORMAT_LABEL, STATUS, TYPE_LABEL } from './labels';
import PairingCard from './PairingCard';
import StandingsTable from './StandingsTable';

const BACK = { to: '/torneios', label: 'Voltar aos torneios' };
const tabClass =
  'h-11 px-1 -mb-px border-b-2 border-transparent text-sm font-semibold text-muted hover:text-fg cursor-pointer transition-colors data-[active]:border-void-soft data-[active]:text-fg';

export default function TournamentDetailsPage() {
  const { id } = useParams<{ id: string }>();
  // A key zera o estado da tela ao trocar de torneio.
  return id ? <TournamentDetails key={id} id={id} /> : null;
}

function TournamentDetails({ id }: { id: string }) {
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [playerName, setPlayerName] = useState('');
  const [activeTab, setActiveTab] = useState('pairings');
  const [busy, setBusy] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const playerInput = useRef<HTMLInputElement>(null);
  const { toast, showToast } = useToast();

  useEffect(() => {
    let active = true;
    tournamentService.getTournamentById(id)
      .then((data) => {
        if (!active) return;
        setTournament(data);
        setStatus('ready');
      })
      .catch((e) => {
        console.error('Error fetching tournament details:', e);
        if (active) setStatus(isAxiosError(e) && e.response?.status === 404 ? 'missing' : 'error');
      });
    return () => { active = false; };
  }, [id, reloadKey]);

  /** Executa uma ação do torneio e avisa quando ela falha. */
  const run = async (action: () => Promise<Tournament>, errorMessage: string) => {
    setBusy(true);
    try {
      setTournament(await action());
      return true;
    } catch (e) {
      console.error(errorMessage, e);
      showToast(errorMessage, 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  if (status === 'loading') {
    return <div className="max-w-7xl mx-auto"><ListSkeleton rows={6} label="Carregando torneio" /></div>;
  }
  if (status === 'missing') {
    return (
      <EmptyState title="Este torneio não existe mais.">
        <Link to="/torneios" className={`mt-2 ${buttonClass()}`}>Ver torneios</Link>
      </EmptyState>
    );
  }
  if (status === 'error' || !tournament) {
    return <LoadError message="Não foi possível carregar o torneio." onRetry={() => { setStatus('loading'); setReloadKey((k) => k + 1); }} />;
  }

  const round = tournament.rounds.find((r) => r.roundNumber === tournament.currentRound);
  const pendingTables = round?.pairings.filter((p) => !p.reported).length ?? 0;
  const enoughPlayers = tournament.players.length >= 2;
  const playersById = new Map(tournament.players.map((p) => [p.id, p]));

  const addPlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = playerName.trim();
    if (!name) return;
    if (await run(() => tournamentService.addPlayer(id, name), 'Não foi possível inscrever o jogador.')) setPlayerName('');
    playerInput.current?.focus();
  };

  const nextRound = async () => {
    if (await run(() => tournamentService.nextRound(id), 'Não foi possível gerar a próxima rodada.')) setActiveTab('pairings');
  };

  const finish = async () => {
    if (await run(() => tournamentService.finishTournament(id), 'Não foi possível finalizar o torneio.')) setActiveTab('standings');
    setConfirmFinish(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <Toast toast={toast} />
      <PageHeader
        title={tournament.name}
        back={BACK}
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-2.5 text-fg"><Gem rarity={STATUS[tournament.status].rarity} />{STATUS[tournament.status].label}</span>
            <span>{FORMAT_LABEL[tournament.format]} · {TYPE_LABEL[tournament.type]} · {tournament.players.length} jogadores · {tournament.date}</span>
          </span>
        }
      >
        {tournament.status === 'active' && (
          <div className="flex flex-wrap items-center gap-2">
            {confirmFinish ? (
              <>
                <p className="w-full xl:w-auto text-sm text-muted xl:mr-2">
                  {pendingTables > 0 ? `${pendingTables} ${pendingTables === 1 ? 'mesa ainda está' : 'mesas ainda estão'} sem resultado.` : 'Não dá para reabrir depois.'}
                </p>
                <button type="button" autoFocus onClick={() => setConfirmFinish(false)} className={buttonClass('secondary')}>Continuar torneio</button>
                <button type="button" onClick={finish} disabled={busy} className={buttonClass('danger')}>Finalizar agora</button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => setConfirmFinish(true)} disabled={busy} className={buttonClass('secondary')}>Finalizar torneio</button>
                <button type="button" onClick={nextRound} disabled={busy || !round || pendingTables > 0} className={buttonClass()}>
                  {pendingTables > 0 ? `${pendingTables} ${pendingTables === 1 ? 'mesa pendente' : 'mesas pendentes'}` : 'Gerar próxima rodada'}
                </button>
              </>
            )}
          </div>
        )}
      </PageHeader>

      {tournament.status === 'registration' ? (
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-8 items-start">
          <section aria-labelledby="players-title" className="min-w-0 order-2 xl:order-1">
            <h2 id="players-title" className="text-lg font-bold mb-3">Inscritos</h2>
            {tournament.players.length === 0 ? (
              <EmptyState title="Ninguém inscrito ainda.">Inscreva pelo menos 2 jogadores para iniciar.</EmptyState>
            ) : (
              <ol className="divide-y divide-line-soft border-y border-line">
                {tournament.players.map((player, i) => (
                  <li key={player.id} className="flex items-center gap-4 py-1.5 px-2">
                    <span className="w-7 text-xs font-bold text-faint" aria-hidden="true">{String(i + 1).padStart(3, '0')}</span>
                    <span className="flex-1 min-w-0 font-semibold break-words">{player.name}</span>
                    <button type="button" disabled={busy} onClick={() => run(() => tournamentService.removePlayer(id, player.id), 'Não foi possível remover o jogador.')} aria-label={`Remover ${player.name}`} title="Remover" className={`${iconButtonClass} hover:text-rose-300!`}>
                      <Icon name="fa-xmark" />
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <div className="order-1 xl:order-2">
            <SealedPanel>
              <form onSubmit={addPlayer} className="space-y-4">
                <PanelHeading title="Inscrever jogador" />
                <Field label="Nome">
                  <input ref={playerInput} type="text" autoFocus autoComplete="off" value={playerName} onChange={(e) => setPlayerName(e.target.value)} className={inputClass()} />
                </Field>
                <button type="submit" disabled={busy || !playerName.trim()} className={`${buttonClass('secondary')} w-full`}>
                  <Icon name="fa-user-plus" />Inscrever
                </button>
              </form>
              <div className="mt-5 pt-5 border-t border-line">
                <button type="button" onClick={() => run(() => tournamentService.startTournament(id), 'Não foi possível iniciar o torneio.')} disabled={busy || !enoughPlayers} className={buttonClass('primary', 'lg')}>
                  Iniciar torneio
                </button>
                {!enoughPlayers && <p className="mt-2 text-sm text-center text-muted">Precisa de pelo menos 2 jogadores.</p>}
              </div>
            </SealedPanel>
          </div>
        </div>
      ) : (
        <Tabs.Root value={activeTab} onValueChange={setActiveTab}>
          <Tabs.List className="flex gap-6 border-b border-line">
            <Tabs.Tab value="pairings" className={tabClass}>Rodada {tournament.currentRound}</Tabs.Tab>
            <Tabs.Tab value="standings" className={tabClass}>Classificação</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="pairings" className="pt-6">
            {round ? (
              <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4 items-start">
                {round.pairings.map((pairing) => (
                  <PairingCard
                    key={pairing.table}
                    pairing={pairing}
                    playersById={playersById}
                    editable={tournament.status === 'active' && !busy}
                    onReport={(winner) => run(() => tournamentService.reportMatch(id, tournament.currentRound, pairing.table, winner), 'Não foi possível salvar o resultado.')}
                  />
                ))}
              </div>
            ) : (
              <EmptyState title="Esta rodada não tem pareamentos." />
            )}
          </Tabs.Panel>
          <Tabs.Panel value="standings" className="pt-2">
            <StandingsTable players={tournament.players} />
          </Tabs.Panel>
        </Tabs.Root>
      )}
    </div>
  );
}
