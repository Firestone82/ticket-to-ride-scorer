/** Scoring shared by every Ticket to Ride version, kept free of Angular so it can be tested on its own. */
import { Rules } from './versions';

/** Points for a route by its length, the same on every map; the index is the length minus one. */
export const ROUTE_POINTS: readonly number[] = [1, 2, 4, 7, 10, 15, 18, 21, 27];

export const POINTS_PER_STATION = 4;
export const MAX_TICKET_VALUE = 99;
export const MAX_EXTRA_POINTS = 999;

export const PLAYER_COLORS = ['blue', 'red', 'green', 'yellow', 'black'] as const;
export type PlayerColor = (typeof PLAYER_COLORS)[number];

export interface Ticket {
  readonly points: number;
  readonly completed: boolean;
}

export interface PlayerState {
  /** Number of claimed routes, in the order of ROUTE_POINTS. */
  readonly routes: readonly number[];
  readonly tickets: readonly Ticket[];
  readonly stationsUsed: number;
  readonly longestRoute: boolean;
  readonly extraPoints: number;
}

export interface Score {
  readonly routes: number;
  readonly tickets: number;
  readonly stations: number;
  readonly longestRoute: number;
  readonly mostTickets: number;
  readonly extraPoints: number;
  readonly total: number;
}

export interface Standing {
  readonly color: PlayerColor;
  readonly rank: number;
  readonly score: Score;
}

export type PerPlayer<T> = Readonly<Record<PlayerColor, T>>;
export type Players = PerPlayer<PlayerState>;

export function perPlayer<T>(value: (color: PlayerColor) => T): PerPlayer<T> {
  return Object.fromEntries(PLAYER_COLORS.map((color) => [color, value(color)])) as Record<PlayerColor, T>;
}

export function emptyPlayer(): PlayerState {
  return { routes: ROUTE_POINTS.map(() => 0), tickets: [], stationsUsed: 0, longestRoute: false, extraPoints: 0 };
}

export function wagonsUsed(player: PlayerState): number {
  return player.routes.reduce((sum, count, i) => sum + count * (i + 1), 0);
}

export function completedTickets(player: PlayerState): number {
  return player.tickets.filter((ticket) => ticket.completed).length;
}

/** Everyone tied for the most completed tickets; nobody as long as no ticket is completed. */
export function mostTicketsHolders(players: Players): PlayerColor[] {
  const most = Math.max(...PLAYER_COLORS.map((color) => completedTickets(players[color])));
  return most > 0 ? PLAYER_COLORS.filter((color) => completedTickets(players[color]) === most) : [];
}

export function scoresOf(players: Players, rules: Rules): PerPlayer<Score> {
  const holders = mostTicketsHolders(players);
  return perPlayer((color) => {
    const player = players[color];
    const parts = {
      routes: player.routes.reduce((sum, count, i) => sum + count * ROUTE_POINTS[i], 0),
      tickets: player.tickets.reduce((sum, t) => sum + (t.completed ? t.points : -t.points), 0),
      stations: (rules.stations - player.stationsUsed) * POINTS_PER_STATION,
      longestRoute: player.longestRoute ? rules.longestRoute : 0,
      mostTickets: holders.includes(color) ? rules.mostTickets : 0,
      extraPoints: player.extraPoints,
    };
    return { ...parts, total: Object.values(parts).reduce((sum, points) => sum + points, 0) };
  });
}

/** A player takes part once anything was entered; otherwise unused stations alone would rank everyone. */
export function hasEntries(player: PlayerState): boolean {
  return (
    player.routes.some((count) => count > 0) ||
    player.tickets.length > 0 ||
    player.stationsUsed > 0 ||
    player.longestRoute ||
    player.extraPoints !== 0
  );
}

export function standings(players: Players, rules: Rules): Standing[] {
  const scores = scoresOf(players, rules);
  /** Points first, then the official tie-breaks: completed tickets, fewest stations used, longest route. */
  const compare = (a: PlayerColor, b: PlayerColor) =>
    scores[b].total - scores[a].total ||
    completedTickets(players[b]) - completedTickets(players[a]) ||
    players[a].stationsUsed - players[b].stationsUsed ||
    Number(players[b].longestRoute) - Number(players[a].longestRoute);
  const sorted = PLAYER_COLORS.filter((color) => hasEntries(players[color])).sort(compare);
  return sorted.map((color) => ({
    color,
    // Players who are still level after every tie-break share the rank.
    rank: 1 + sorted.findIndex((other) => compare(other, color) === 0),
    score: scores[color],
  }));
}
