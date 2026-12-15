import { useState, type FormEvent } from "react";

import { TeamLogo } from "@/components/tournament/TeamLogo";
import { getTeam } from "@/lib/teams";
import { MODES, WINS_TO_CHAMPION, canStart, type Mode } from "@/lib/tournament";
import { cn } from "@/lib/utils";

const PLAYERS = [
  { label: "Игрок 1", focus: "focus:border-player-one" },
  { label: "Игрок 2", focus: "focus:border-player-two" },
] as const;

export function StartScreen({
  initialNames,
  initialMode,
  onStart,
}: {
  initialNames: [string, string];
  initialMode: Mode;
  onStart: (names: [string, string], mode: Mode) => void;
}) {
  const [names, setNames] = useState<[string, string]>(initialNames);
  const [mode, setMode] = useState<Mode>(initialMode);
  const ready = canStart(names);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (ready) onStart(names, mode);
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-6">
      <header className="pt-4 text-center">
        <div className="flex items-end justify-center gap-1" aria-hidden>
          <TeamLogo team={getTeam("real-madrid")} className="h-14 w-12 -rotate-12" />
          <TeamLogo team={getTeam("liverpool")} className="h-20 w-16" />
          <TeamLogo team={getTeam("barcelona")} className="h-14 w-12 rotate-12" />
        </div>
        <h1 className="mt-4 font-display text-4xl font-bold uppercase tracking-tight">
          FC 27 <span className="text-primary">Рулетка</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Случайные команды для турнира на двоих
        </p>
      </header>

      <fieldset className="grid grid-cols-2 gap-3">
        <legend className="sr-only">Игроки</legend>
        {PLAYERS.map((player, index) => (
          <label key={player.label} className="block min-w-0">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {player.label}
            </span>
            <input
              required
              maxLength={14}
              autoComplete="off"
              enterKeyHint={index === 0 ? "next" : "done"}
              placeholder="Имя"
              value={names[index] ?? ""}
              onChange={(event) =>
                setNames(
                  index === 0 ? [event.target.value, names[1]] : [names[0], event.target.value],
                )
              }
              className={cn(
                "h-14 w-full rounded-xl border-2 border-input bg-card px-4 text-lg font-semibold outline-hidden placeholder:font-normal placeholder:text-muted-foreground/60",
                player.focus,
              )}
            />
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Режим
        </legend>
        <div className="grid grid-cols-2 gap-3">
          {MODES.map((option) => {
            const active = option.id === mode;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(option.id)}
                className={cn(
                  "flex min-h-24 flex-col justify-center rounded-2xl border-2 px-3 py-3 text-left transition-colors active:scale-[0.98]",
                  active
                    ? "border-primary bg-primary/10"
                    : "border-transparent bg-card hover:bg-accent",
                )}
              >
                <span
                  className={cn(
                    "font-display text-lg font-semibold uppercase leading-tight",
                    active && "text-primary",
                  )}
                >
                  {option.title}
                </span>
                <span className="mt-1 text-xs leading-snug text-muted-foreground">
                  {option.hint}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-auto pt-2">
        {!ready ? (
          <p className="mb-2 text-center text-sm text-muted-foreground">
            Введите имена обоих игроков
          </p>
        ) : null}
        <button
          type="submit"
          disabled={!ready}
          className="h-16 w-full rounded-2xl bg-primary font-display text-xl font-bold uppercase tracking-wide text-primary-foreground shadow-glow transition active:scale-[0.98] disabled:opacity-40 disabled:shadow-none"
        >
          Начать серию до {WINS_TO_CHAMPION} побед
        </button>
      </div>
    </form>
  );
}
