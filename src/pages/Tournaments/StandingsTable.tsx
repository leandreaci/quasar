import type { Player } from '../../types/tournament';
import { Gem, type Rarity } from '../../components/ui';

const PODIUM: Rarity[] = ['mythic', 'rare', 'uncommon'];

const byStanding = (a: Player, b: Player) =>
  b.points - a.points || b.wins - a.wins || b.draws - a.draws || a.losses - b.losses;

export default function StandingsTable({ players }: { players: Player[] }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-line text-xs font-semibold text-muted">
          <th scope="col" className="px-2 py-3 w-16 text-left">Pos.</th>
          <th scope="col" className="px-2 py-3 text-left">Jogador</th>
          <th scope="col" className="px-2 py-3 w-16 text-right">Pontos</th>
          <th scope="col" className="px-2 py-3 w-10 sm:w-20 text-right"><abbr title="Vitórias" className="no-underline">V</abbr></th>
          <th scope="col" className="px-2 py-3 w-10 sm:w-20 text-right"><abbr title="Empates" className="no-underline">E</abbr></th>
          <th scope="col" className="px-2 py-3 w-10 sm:w-20 text-right"><abbr title="Derrotas" className="no-underline">D</abbr></th>
        </tr>
      </thead>
      <tbody>
        {[...players].sort(byStanding).map((player, i) => (
          <tr key={player.id} className="border-b border-line-soft">
            <td className="px-2 py-3.5 font-bold">
              <span className="inline-flex items-center gap-2.5"><span className="w-5">{i + 1}</span>{PODIUM[i] && <Gem rarity={PODIUM[i]} />}</span>
            </td>
            <th scope="row" className="px-2 py-3.5 text-left font-semibold break-words">
              {player.name}
              {player.dropped && <span className="ml-2 text-xs font-medium text-rose-300">Desistiu</span>}
            </th>
            <td className="px-2 py-3.5 text-right text-base font-bold">{player.points}</td>
            <td className="px-2 py-3.5 text-right text-muted">{player.wins}</td>
            <td className="px-2 py-3.5 text-right text-muted">{player.draws}</td>
            <td className="px-2 py-3.5 text-right text-muted">{player.losses}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
