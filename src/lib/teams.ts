import data from "@/data/teams.json";

export type TeamKind = "club" | "national";
export type LogoPattern =
  | "solid"
  | "stripes"
  | "halves"
  | "band"
  | "sash"
  | "hoops"
  | "pale"
  | "checks";

export interface Team {
  id: string;
  code: string;
  name: string;
  /** Name the game uses for a club it has no licence for. */
  gameName: string | null;
  league: string;
  kind: TeamKind;
  stars: number;
  ovr: number;
  primary: string;
  secondary: string;
  text: string;
  outline: string;
  pattern: LogoPattern;
}

export interface Derby {
  name: string;
  teams: [string, string];
}

export const TEAMS = data.teams as Team[];
export const DERBIES = data.derbies as Derby[];
export const TOP_LEAGUES = ["АПЛ", "Ла Лига", "Серия А", "Бундеслига", "Лига 1"] as const;

const TEAM_BY_ID = new Map(TEAMS.map((team) => [team.id, team]));

export function getTeam(id: string): Team {
  const team = TEAM_BY_ID.get(id);
  if (!team) throw new Error(`Unknown team: ${id}`);
  return team;
}

export function hasTeam(id: string): boolean {
  return TEAM_BY_ID.has(id);
}
