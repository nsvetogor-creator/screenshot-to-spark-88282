import { Stars } from "@/components/tournament/Stars";
import { TeamLogo } from "@/components/tournament/TeamLogo";
import type { Team } from "@/lib/teams";
import type { Player } from "@/lib/tournament";
import { cn } from "@/lib/utils";

export function TeamCard({
  team,
  owner,
  side,
  rolling,
}: {
  team: Team | null;
  owner: string;
  side: Player;
  rolling: boolean;
}) {
  return (
    <article
      className={cn(
        "flex min-w-0 flex-col items-center rounded-2xl border bg-card px-2 pb-4 pt-3 text-center shadow-lg",
        side === 0 ? "border-player-one/40" : "border-player-two/40",
      )}
    >
      <p
        className={cn(
          "w-full truncate font-display text-sm font-semibold uppercase tracking-wider",
          side === 0 ? "text-player-one" : "text-player-two",
        )}
      >
        {owner}
      </p>
      <div
        key={rolling ? "rolling" : (team?.id ?? "empty")}
        className={cn(
          "mt-2 flex w-full min-w-0 flex-col items-center",
          rolling ? "scale-95 opacity-70 blur-[1px]" : team && "animate-card-pop",
        )}
      >
        <TeamLogo team={team} className="h-24 w-20 text-foreground drop-shadow-lg" />
        <h2 className="mt-2 flex min-h-12 w-full items-center justify-center font-display text-lg font-semibold uppercase leading-tight wrap-break-word">
          {team?.name ?? "Команда"}
        </h2>
        <p className="min-h-4 text-xs text-muted-foreground">
          {team?.gameName ? `(${team.gameName})` : ""}
        </p>
        <p className="mt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {team?.league ?? "—"}
        </p>
        <div className="mt-2 flex items-center gap-2">
          <Stars value={team?.stars ?? 0} />
          <span className="rounded-md bg-secondary px-1.5 py-0.5 font-display text-sm font-semibold tabular-nums">
            {team ? team.ovr : "––"} <span className="text-xs text-muted-foreground">OVR</span>
          </span>
        </div>
      </div>
    </article>
  );
}
