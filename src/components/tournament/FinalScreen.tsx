import { Trophy } from "lucide-react";

import { MatchHistory } from "@/components/tournament/MatchHistory";
import { TeamLogo } from "@/components/tournament/TeamLogo";
import { getTeam } from "@/lib/teams";
import { REROLLS_PER_PLAYER, type Player, type Series } from "@/lib/tournament";
import { cn } from "@/lib/utils";

const PLAYERS: Player[] = [0, 1];

export function FinalScreen({ series, onReset }: { series: Series; onReset: () => void }) {
  const champion: Player = series.score[0] > series.score[1] ? 0 : 1;
  const wonWith = series.history
    .filter((match) => match.winner === champion)
    .map((match) => getTeam(match.teamIds[champion]));

  return (
    <div className="flex flex-1 flex-col gap-5">
      <header className="pt-6 text-center">
        <div
          className={cn(
            "mx-auto flex size-24 items-center justify-center rounded-full shadow-glow",
            champion === 0
              ? "bg-player-one text-player-one-foreground"
              : "bg-player-two text-player-two-foreground",
          )}
        >
          <Trophy className="size-12" aria-hidden />
        </div>
        <p className="mt-4 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Чемпион серии
        </p>
        <h1
          className={cn(
            "font-display text-5xl font-bold uppercase leading-tight wrap-break-word",
            champion === 0 ? "text-player-one" : "text-player-two",
          )}
        >
          {series.names[champion]}
        </h1>
        <p className="mt-1 font-display text-3xl font-bold tabular-nums">
          {series.score[0]} : {series.score[1]}
        </p>
      </header>

      <section aria-label="Статистика серии" className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-card px-2 py-3">
          <p className="font-display text-2xl font-bold tabular-nums">{series.history.length}</p>
          <p className="text-xs text-muted-foreground">матчей</p>
        </div>
        {PLAYERS.map((player) => (
          <div key={player} className="min-w-0 rounded-xl bg-card px-2 py-3">
            <p className="font-display text-2xl font-bold tabular-nums">
              {REROLLS_PER_PLAYER - series.rerolls[player]}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              перекрутов · {series.names[player]}
            </p>
          </div>
        ))}
      </section>

      <section aria-label="Победные команды">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Победные команды чемпиона
        </h2>
        <ul className="flex flex-wrap gap-2">
          {wonWith.map((team, index) => (
            <li
              key={index}
              className="flex items-center gap-1.5 rounded-xl bg-card py-1.5 pl-2 pr-3 text-sm"
            >
              <TeamLogo team={team} className="h-7 w-6" />
              {team.name}
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="История серии">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Все матчи
        </h2>
        <MatchHistory series={series} />
      </section>

      <div className="sticky bottom-0 -mx-4 mt-auto bg-linear-to-t from-background from-70% to-transparent px-4 pb-1 pt-6">
        <button
          type="button"
          onClick={onReset}
          className="h-16 w-full rounded-2xl bg-primary font-display text-xl font-bold uppercase tracking-wide text-primary-foreground shadow-glow transition active:scale-[0.98]"
        >
          Новый турнир
        </button>
      </div>
    </div>
  );
}
