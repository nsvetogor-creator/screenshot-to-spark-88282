import { Trophy } from "lucide-react";

import { TeamLogo } from "@/components/tournament/TeamLogo";
import { getTeam } from "@/lib/teams";
import type { Series } from "@/lib/tournament";
import { cn } from "@/lib/utils";

/** Compact list of the matches played so far in the series. */
export function MatchHistory({ series }: { series: Series }) {
  if (series.history.length === 0) {
    return <p className="text-center text-sm text-muted-foreground">Матчей пока не было</p>;
  }
  return (
    <ol className="space-y-1.5">
      {series.history.map((match, index) => {
        const [a, b] = [getTeam(match.teamIds[0]), getTeam(match.teamIds[1])];
        return (
          <li
            key={index}
            className="grid grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-2 rounded-xl bg-card px-3 py-2 text-sm"
          >
            <span className="font-display text-muted-foreground tabular-nums">{index + 1}</span>
            <span className="flex min-w-0 items-center gap-1.5 font-display uppercase">
              <TeamLogo team={a} className="h-6 w-5 shrink-0" />
              <span className={cn(match.winner === 0 ? "text-foreground" : "text-muted-foreground")}>
                {a.code}
              </span>
              <span className="text-muted-foreground">–</span>
              <span className={cn(match.winner === 1 ? "text-foreground" : "text-muted-foreground")}>
                {b.code}
              </span>
              <TeamLogo team={b} className="h-6 w-5 shrink-0" />
              {match.label ? (
                <span className="truncate text-xs normal-case text-muted-foreground">
                  {match.label}
                </span>
              ) : null}
            </span>
            <span
              className={cn(
                "flex max-w-28 items-center gap-1 font-medium",
                match.winner === 0 ? "text-player-one" : "text-player-two",
              )}
            >
              <Trophy className="size-3.5 shrink-0" aria-hidden />
              <span className="truncate">{series.names[match.winner]}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
