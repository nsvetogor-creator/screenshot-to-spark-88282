import type { Series } from "@/lib/tournament";

export function Scoreboard({ series }: { series: Series }) {
  const [one, two] = series.names;
  const [a, b] = series.score;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border bg-card px-4 py-3 shadow-lg">
      <p className="truncate text-right font-display text-xl font-semibold uppercase text-player-one">
        {one}
      </p>
      <p
        aria-label={`Счёт: ${one} ${a}, ${two} ${b}`}
        className="font-display text-5xl font-bold leading-none tabular-nums"
      >
        {a}
        <span className="mx-1.5 text-muted-foreground">:</span>
        {b}
      </p>
      <p className="truncate font-display text-xl font-semibold uppercase text-player-two">
        {two}
      </p>
    </div>
  );
}
