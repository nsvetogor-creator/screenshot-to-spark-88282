import { useEffect, useRef, useState } from "react";
import { RefreshCw, X } from "lucide-react";

import { MatchHistory } from "@/components/tournament/MatchHistory";
import { Scoreboard } from "@/components/tournament/Scoreboard";
import { TeamCard } from "@/components/tournament/TeamCard";
import { getTeam, type Team } from "@/lib/teams";
import { MODES, modePool, type Player, type Series } from "@/lib/tournament";
import { cn } from "@/lib/utils";

const SPIN_MS = 1000;
const REROLL_MS = 700;
const PLAYERS: Player[] = [0, 1];

function buzz(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(pattern);
}

export function MatchScreen({
  series,
  onSpin,
  onReroll,
  onWin,
  onQuit,
}: {
  series: Series;
  onSpin: () => void;
  onReroll: (player: Player) => void;
  onWin: (player: Player) => void;
  onQuit: () => void;
}) {
  const [rolling, setRolling] = useState<[boolean, boolean]>([false, false]);
  const [flicker, setFlicker] = useState<[Team | null, Team | null]>([null, null]);
  const timers = useRef<number[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  /** Flicks random teams through the given cards before the drawn ones show. */
  function roll(cards: [boolean, boolean], duration: number) {
    buzz(15);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      buzz([30, 40, 60]);
      return;
    }
    const pool = modePool(series.mode);
    const random = () => pool[Math.floor(Math.random() * pool.length)] ?? null;
    const tick = () => setFlicker([random(), random()]);
    tick();
    setRolling(cards);
    const interval = window.setInterval(tick, 70);
    const stop = window.setTimeout(() => {
      window.clearInterval(interval);
      setRolling([false, false]);
      buzz([30, 40, 60]);
    }, duration);
    timers.current = [interval, stop];
  }

  const { current, mode } = series;
  const busy = rolling[0] || rolling[1];
  const matchNumber = series.history.length + 1;
  const modeTitle = MODES.find((option) => option.id === mode)?.title ?? "";
  const shown = PLAYERS.map((player) =>
    rolling[player] ? flicker[player] : current ? getTeam(current.teamIds[player]) : null,
  );

  function spin() {
    onSpin();
    roll([true, true], SPIN_MS);
  }

  function reroll(player: Player) {
    onReroll(player);
    roll(mode === "derby" ? [true, true] : [player === 0, player === 1], REROLL_MS);
  }

  function quit() {
    if (window.confirm("Завершить серию? Счёт будет сброшен.")) onQuit();
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      <Scoreboard series={series} />

      <div className="flex items-center justify-between gap-3">
        <h1 className="min-w-0 truncate font-display text-lg font-semibold uppercase">
          Матч {matchNumber}{" "}
          <span className="text-muted-foreground">
            · {current?.label && !busy ? current.label : modeTitle}
          </span>
        </h1>
        <button
          type="button"
          onClick={quit}
          className="flex h-9 shrink-0 items-center gap-1 rounded-lg px-2 text-sm text-muted-foreground hover:bg-accent"
        >
          <X className="size-4" aria-hidden />
          Завершить
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {PLAYERS.map((player) => {
          const left = series.rerolls[player];
          return (
            <section
              key={player}
              aria-label={series.names[player]}
              className="flex min-w-0 flex-col gap-2"
            >
              <TeamCard
                team={shown[player] ?? null}
                owner={series.names[player]}
                side={player}
                rolling={rolling[player]}
              />
              <button
                type="button"
                disabled={!current || busy || left <= 0}
                onClick={() => reroll(player)}
                className="flex min-h-12 items-center justify-center gap-1.5 rounded-xl border bg-secondary px-2 text-sm font-medium transition active:scale-[0.98] disabled:opacity-40"
              >
                <RefreshCw className="size-4 shrink-0" aria-hidden />
                <span>Перекрутить (осталось: {left})</span>
              </button>
            </section>
          );
        })}
      </div>
      {mode === "derby" ? (
        <p className="-mt-1 text-center text-xs text-muted-foreground">
          В дерби перекрут меняет всю пару: соперники идут вместе.
        </p>
      ) : null}

      <section aria-label="История серии" className="pb-2">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          История серии
        </h2>
        <MatchHistory series={series} />
      </section>

      <div className="sticky bottom-0 -mx-4 mt-auto bg-linear-to-t from-background from-70% to-transparent px-4 pb-1 pt-6">
        {current ? (
          <div className="grid grid-cols-2 gap-3">
            {PLAYERS.map((player) => (
              <button
                key={player}
                type="button"
                disabled={busy}
                onClick={() => {
                  buzz(25);
                  onWin(player);
                }}
                className={cn(
                  "flex h-16 min-w-0 flex-col items-center justify-center rounded-2xl px-2 font-display font-bold uppercase leading-tight transition active:scale-[0.98] disabled:opacity-40",
                  player === 0
                    ? "bg-player-one text-player-one-foreground"
                    : "bg-player-two text-player-two-foreground",
                )}
              >
                <span className="text-xs tracking-wider">Победил</span>
                <span className="w-full truncate text-lg">{series.names[player]}</span>
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            onClick={spin}
            className="h-16 w-full rounded-2xl bg-primary font-display text-xl font-bold uppercase tracking-wide text-primary-foreground shadow-glow transition active:scale-[0.98]"
          >
            Крутить команды
          </button>
        )}
      </div>
    </div>
  );
}
