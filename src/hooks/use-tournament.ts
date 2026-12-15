import { useEffect, useState } from "react";

import { hasTeam } from "@/lib/teams";
import {
  INITIAL_SERIES,
  MODES,
  newTournament,
  recordWin,
  reroll,
  spin,
  startSeries,
  type Mode,
  type Player,
  type Series,
} from "@/lib/tournament";

const STORAGE_KEY = "fc27-roulette-series-v1";

function readSaved(): Series | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Series;
    const ids = [
      ...(saved.current?.teamIds ?? []),
      ...saved.history.flatMap((match) => match.teamIds),
    ];
    const valid =
      ["start", "match", "final"].includes(saved.phase) &&
      MODES.some((mode) => mode.id === saved.mode) &&
      saved.names.length === 2 &&
      saved.score.length === 2 &&
      saved.rerolls.length === 2 &&
      Array.isArray(saved.used) &&
      ids.every(hasTeam);
    return valid ? saved : null;
  } catch {
    return null;
  }
}

/** The series in progress, kept on the device so a reload or app switch does not lose it. */
export function useTournament() {
  const [series, setSeries] = useState<Series>(INITIAL_SERIES);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = readSaved();
    if (saved) setSeries(saved);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(series));
    } catch {
      // Storage can be unavailable (private mode); the series then lives in memory only.
    }
  }, [series, ready]);

  return {
    series,
    ready,
    start: (names: [string, string], mode: Mode) => setSeries(startSeries(names, mode)),
    spin: () => setSeries(spin(series)),
    reroll: (player: Player) => setSeries(reroll(series, player)),
    recordWin: (player: Player) => setSeries(recordWin(series, player)),
    reset: () => setSeries(newTournament(series)),
  };
}
