import { describe, expect, it } from "vitest";

import { DERBIES, TEAMS, TOP_LEAGUES, getTeam } from "@/lib/teams";
import {
  canStart,
  drawPair,
  recordWin,
  reroll,
  spin,
  startSeries,
  type Mode,
  type Rng,
  type Series,
} from "@/lib/tournament";

function seeded(seed: number): Rng {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function draws(mode: Mode) {
  const rng = seeded(7);
  return Array.from({ length: 300 }, () => {
    const pair = drawPair(mode, [], rng);
    return { pair, a: getTeam(pair.teamIds[0]), b: getTeam(pair.teamIds[1]) };
  });
}

const started = (mode: Mode): Series => startSeries(["Аня", "Борис"], mode);

describe("team database", () => {
  it("has 45–50 clubs rated 4–5★ and 12 national teams rated 4.5–5★", () => {
    const clubs = TEAMS.filter((t) => t.kind === "club");
    const nationals = TEAMS.filter((t) => t.kind === "national");
    expect(clubs.length).toBeGreaterThanOrEqual(45);
    expect(clubs.length).toBeLessThanOrEqual(50);
    expect(clubs.every((t) => t.stars >= 4 && t.stars <= 5)).toBe(true);
    expect(nationals).toHaveLength(12);
    expect(nationals.every((t) => t.stars >= 4.5 && t.stars <= 5)).toBe(true);
  });

  it("has at least 15 derby pairs", () => {
    expect(DERBIES.length).toBeGreaterThanOrEqual(15);
  });
});

describe("drawing a pair", () => {
  it("close: two different clubs within 0.5★ or 3 OVR", () => {
    for (const { a, b } of draws("close")) {
      expect(a.id).not.toBe(b.id);
      expect(a.kind).toBe("club");
      expect(b.kind).toBe("club");
      expect(Math.abs(a.stars - b.stars) <= 0.5 || Math.abs(a.ovr - b.ovr) <= 3).toBe(true);
    }
  });

  it("league: two different clubs of one top league within 0.5★", () => {
    for (const { a, b } of draws("league")) {
      expect(a.id).not.toBe(b.id);
      expect(TOP_LEAGUES).toContain(a.league);
      expect(b.league).toBe(a.league);
      expect(Math.abs(a.stars - b.stars)).toBeLessThanOrEqual(0.5);
    }
  });

  it("derby: a listed rivalry, shown with its name", () => {
    for (const { pair } of draws("derby")) {
      const derby = DERBIES.find((d) => d.name === pair.label);
      expect(derby).toBeDefined();
      expect([...pair.teamIds].sort()).toEqual([...(derby?.teams ?? [])].sort());
    }
  });

  it("national: two different national teams rated 4.5★ or more", () => {
    for (const { a, b } of draws("national")) {
      expect(a.id).not.toBe(b.id);
      expect(a.kind).toBe("national");
      expect(b.kind).toBe("national");
      expect(Math.min(a.stars, b.stars)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("series", () => {
  it("needs both player names to start", () => {
    expect(canStart(["Аня", "  "])).toBe(false);
    expect(startSeries(["Аня", ""], "close").phase).toBe("start");
    expect(started("close").phase).toBe("match");
  });

  it("never repeats a team across a full 9-match series", () => {
    const rng = seeded(3);
    let series = started("close");
    const seen: string[] = [];
    for (let match = 0; match < 9; match++) {
      series = spin(series, rng);
      seen.push(...(series.current?.teamIds ?? []));
      series = recordWin(series, match % 2 === 0 ? 0 : 1);
    }
    expect(seen).toHaveLength(18);
    expect(new Set(seen).size).toBe(18);
  });

  it("reroll changes only that player's team, keeps the league and runs out after 2", () => {
    const rng = seeded(11);
    let series = spin(started("league"), rng);
    const before = series.current?.teamIds ?? ["", ""];

    series = reroll(series, 0, rng);
    const after = series.current?.teamIds ?? ["", ""];
    expect(after[1]).toBe(before[1]);
    expect(after[0]).not.toBe(before[0]);
    expect(getTeam(after[0]).league).toBe(getTeam(after[1]).league);
    expect(series.used).toContain(before[0]);
    expect(series.rerolls).toEqual([1, 2]);

    series = reroll(series, 0, rng);
    expect(series.rerolls).toEqual([0, 2]);
    const spent = series.current;
    series = reroll(series, 0, rng);
    expect(series.current).toEqual(spent);
    expect(series.rerolls).toEqual([0, 2]);
  });

  it("ends when a player reaches 5 wins", () => {
    const rng = seeded(5);
    let series = started("national");
    for (let match = 0; match < 4; match++) {
      series = recordWin(spin(series, rng), 1);
    }
    expect(series.phase).toBe("match");
    series = recordWin(spin(series, rng), 1);
    expect(series.phase).toBe("final");
    expect(series.score).toEqual([0, 5]);
    expect(series.history).toHaveLength(5);
  });
});
