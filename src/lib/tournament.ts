import { DERBIES, TEAMS, TOP_LEAGUES, getTeam, type Team } from "@/lib/teams";

export type Mode = "close" | "league" | "derby" | "national";
export type Player = 0 | 1;
export type Rng = () => number;

export const WINS_TO_CHAMPION = 5;
export const REROLLS_PER_PLAYER = 2;

export const MODES: { id: Mode; title: string; hint: string }[] = [
  { id: "close", title: "Близкие по силе", hint: "Клубы 4–5★, разница до 0.5★ или 3 OVR" },
  { id: "league", title: "Одна лига", hint: "Две команды из одной топ-лиги" },
  { id: "derby", title: "Дерби", hint: "Принципиальные соперники" },
  { id: "national", title: "Сборные", hint: "Сборные 4.5–5★" },
];

export interface Pairing {
  teamIds: [string, string];
  /** Derby name, when the pair is one. */
  label: string | null;
}

export interface PlayedMatch extends Pairing {
  winner: Player;
}

export interface Series {
  phase: "start" | "match" | "final";
  names: [string, string];
  mode: Mode;
  score: [number, number];
  rerolls: [number, number];
  /** Every team shown so far in this series, rerolled-away ones included. */
  used: string[];
  current: Pairing | null;
  history: PlayedMatch[];
}

export const INITIAL_SERIES: Series = {
  phase: "start",
  names: ["", ""],
  mode: "close",
  score: [0, 0],
  rerolls: [REROLLS_PER_PLAYER, REROLLS_PER_PLAYER],
  used: [],
  current: null,
  history: [],
};

function pick<T>(items: readonly T[], rng: Rng): T | undefined {
  return items[Math.floor(rng() * items.length)];
}

function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const a = result[i];
    const b = result[j];
    if (a !== undefined && b !== undefined) {
      result[i] = b;
      result[j] = a;
    }
  }
  return result;
}

const isTopLeague = (league: string) => (TOP_LEAGUES as readonly string[]).includes(league);

/** Teams a mode can draw from. */
export function modePool(mode: Mode): Team[] {
  switch (mode) {
    case "close":
      return TEAMS.filter((t) => t.kind === "club" && t.stars >= 4);
    case "league":
      return TEAMS.filter((t) => t.kind === "club" && t.stars >= 4 && isTopLeague(t.league));
    case "national":
      return TEAMS.filter((t) => t.kind === "national" && t.stars >= 4.5);
    case "derby": {
      const ids = new Set(DERBIES.flatMap((d) => d.teams));
      return TEAMS.filter((t) => ids.has(t.id));
    }
  }
}

/** Whether two teams may meet in a mode. */
export function isBalanced(mode: Mode, a: Team, b: Team): boolean {
  if (a.id === b.id) return false;
  const starGap = Math.abs(a.stars - b.stars);
  switch (mode) {
    case "close":
      return starGap <= 0.5 || Math.abs(a.ovr - b.ovr) <= 3;
    case "league":
      return a.league === b.league && starGap <= 0.5;
    case "national":
      return starGap <= 0.5;
    case "derby":
      return DERBIES.some((d) => d.teams.includes(a.id) && d.teams.includes(b.id));
  }
}

function tryDraw(mode: Mode, blocked: ReadonlySet<string>, rng: Rng): Pairing | null {
  if (mode === "derby") {
    const derby = pick(
      DERBIES.filter((d) => !blocked.has(d.teams[0]) && !blocked.has(d.teams[1])),
      rng,
    );
    if (!derby) return null;
    const [a, b] = derby.teams;
    return { teamIds: rng() < 0.5 ? [a, b] : [b, a], label: derby.name };
  }
  const pool = modePool(mode).filter((t) => !blocked.has(t.id));
  const leagues: (string | null)[] = mode === "league" ? shuffle(TOP_LEAGUES, rng) : [null];
  for (const league of leagues) {
    const firsts = shuffle(league ? pool.filter((t) => t.league === league) : pool, rng);
    for (const first of firsts) {
      const second = pick(
        pool.filter((t) => isBalanced(mode, first, t)),
        rng,
      );
      if (second) return { teamIds: [first.id, second.id], label: null };
    }
  }
  return null;
}

/**
 * Draws a pair for a mode, skipping teams already used in the series. When no unused pair is
 * left, used teams come back, except the ones in `avoid`.
 */
export function drawPair(
  mode: Mode,
  used: Iterable<string>,
  rng: Rng = Math.random,
  avoid: Iterable<string> = [],
): Pairing {
  const avoided = new Set(avoid);
  const pairing =
    tryDraw(mode, new Set([...used, ...avoided]), rng) ?? tryDraw(mode, avoided, rng);
  if (!pairing) throw new Error(`No teams left for mode ${mode}`);
  return pairing;
}

/** Draws a new opponent for the team that stays, within the mode's balance rule. */
export function drawReplacement(
  mode: Mode,
  keepId: string,
  used: Iterable<string>,
  rng: Rng = Math.random,
  avoid: Iterable<string> = [],
): string | null {
  const keep = getTeam(keepId);
  const avoided = new Set(avoid);
  const candidates = modePool(mode).filter((t) => isBalanced(mode, keep, t));
  const blocked = new Set([...used, ...avoided]);
  const fresh = pick(
    candidates.filter((t) => !blocked.has(t.id)),
    rng,
  );
  const team =
    fresh ??
    pick(
      candidates.filter((t) => !avoided.has(t.id)),
      rng,
    );
  return team?.id ?? null;
}

export function canStart(names: readonly [string, string]): boolean {
  return names[0].trim().length > 0 && names[1].trim().length > 0;
}

export function startSeries(names: readonly [string, string], mode: Mode): Series {
  if (!canStart(names)) return { ...INITIAL_SERIES, names: [names[0], names[1]], mode };
  return { ...INITIAL_SERIES, phase: "match", names: [names[0].trim(), names[1].trim()], mode };
}

export function spin(series: Series, rng: Rng = Math.random): Series {
  if (series.phase !== "match" || series.current) return series;
  const current = drawPair(series.mode, series.used, rng);
  return { ...series, current, used: [...series.used, ...current.teamIds] };
}

/**
 * Spends one of the player's rerolls. Only that player's team changes; in derby mode the rival
 * is fixed by the pair, so the whole derby is replaced.
 */
export function reroll(series: Series, player: Player, rng: Rng = Math.random): Series {
  const { current } = series;
  if (series.phase !== "match" || !current || series.rerolls[player] <= 0) return series;

  let next: Pairing;
  if (series.mode === "derby") {
    next = drawPair("derby", series.used, rng, current.teamIds);
  } else {
    const keepId = current.teamIds[player === 0 ? 1 : 0];
    const replacement = drawReplacement(series.mode, keepId, series.used, rng, current.teamIds);
    if (!replacement) return series;
    next = {
      teamIds: player === 0 ? [replacement, keepId] : [keepId, replacement],
      label: null,
    };
  }

  const rerolls: [number, number] = [...series.rerolls];
  rerolls[player] -= 1;
  const added = next.teamIds.filter((id) => !series.used.includes(id));
  return { ...series, current: next, rerolls, used: [...series.used, ...added] };
}

export function recordWin(series: Series, player: Player): Series {
  if (series.phase !== "match" || !series.current) return series;
  const score: [number, number] = [...series.score];
  score[player] += 1;
  return {
    ...series,
    score,
    history: [...series.history, { ...series.current, winner: player }],
    current: null,
    phase: score[player] >= WINS_TO_CHAMPION ? "final" : "match",
  };
}

export function newTournament(series: Series): Series {
  return { ...INITIAL_SERIES, names: series.names, mode: series.mode };
}
