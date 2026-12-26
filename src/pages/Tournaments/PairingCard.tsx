import type { Pairing, Player } from '../../types/tournament';
import { Icon } from '../../components/ui';

interface PairingCardProps {
  pairing: Pairing;
  playersById: Map<string, Player>;
  editable: boolean;
  onReport: (winner: string) => void;
}

/** Uma mesa: tocar no jogador registra a vitória. Tocar em outro corrige o resultado. */
export default function PairingCard({ pairing, playersById, editable, onReport }: PairingCardProps) {
  const title = pairing.isBye ? 'Folga (bye)' : `Mesa ${pairing.table}`;
  const canReport = editable && !pairing.isBye;

  return (
    <section aria-label={title} className="bg-surface rounded-2xl p-4">
      <div className="flex items-baseline justify-between gap-3 px-1 mb-3">
        <h3 className="font-bold">{title}</h3>
        <p className={`text-xs ${pairing.reported ? 'text-muted' : 'text-rare'}`}>
          {pairing.isBye ? 'Vitória automática' : pairing.reported ? 'Resultado salvo' : 'Toque em quem venceu'}
        </p>
      </div>
      <div className="space-y-1.5">
        {pairing.players.map((playerId) => {
          const player = playersById.get(playerId);
          const won = pairing.winner === playerId;
          return (
            <button
              key={playerId}
              type="button"
              disabled={!canReport}
              aria-pressed={won}
              onClick={() => { if (!won) onReport(playerId); }}
              className={`w-full min-h-12 px-3.5 py-2 rounded-xl flex items-center gap-3 text-left transition-colors enabled:cursor-pointer ${won ? 'bg-void text-white' : 'bg-raised enabled:hover:bg-line'}`}
            >
              <span className="flex-1 min-w-0 font-semibold break-words">{player?.name ?? 'Jogador removido'}</span>
              <span className={`text-xs whitespace-nowrap ${won ? 'text-white' : 'text-muted'}`}>{player?.points ?? 0} pts</span>
              {won && <><Icon name="fa-trophy" className="text-sm" /><span className="sr-only">Vencedor</span></>}
            </button>
          );
        })}
        {!pairing.isBye && (
          <button
            type="button"
            disabled={!canReport}
            aria-pressed={!!pairing.isDraw}
            onClick={() => { if (!pairing.isDraw) onReport('draw'); }}
            className={`w-full h-11 rounded-xl text-sm font-semibold transition-colors enabled:cursor-pointer ${pairing.isDraw ? 'bg-void text-white' : 'text-muted enabled:hover:bg-raised enabled:hover:text-fg'}`}
          >
            Empate
          </button>
        )}
      </div>
    </section>
  );
}
