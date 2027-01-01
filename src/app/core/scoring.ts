/** Scoring rules of Ticket to Ride: Europe, kept free of Angular so they can be tested on their own. */

export interface RouteLength {
  readonly length: number;
  readonly points: number;
}

export const ROUTE_LENGTHS: readonly RouteLength[] = [
  { length: 1, points: 1 },
  { length: 2, points: 2 },
  { length: 3, points: 4 },
  { length: 4, points: 7 },
  { length: 6, points: 15 },
  { length: 8, points: 21 },
];

export const TOTAL_WAGONS = 45;
export const TOTAL_STATIONS = 3;
export const POINTS_PER_STATION = 4;
export const LONGEST_ROUTE_POINTS = 10;

/** Values printed on the tickets of the base game: regular ones first, then the long routes. */
export const REGULAR_TICKET_VALUES: readonly number[] = [5, 6, 7, 8, 9, 10, 11, 12, 13];
export const LONG_TICKET_VALUES: readonly number[] = [20, 21];
export const MAX_TICKET_VALUE = 99;

export const PLAYER_COLORS = ['blue', 'red', 'green', 'yellow', 'black'] as const;
export type PlayerColor = (typeof PLAYER_COLORS)[number];

export interface Ticket {
  readonly points: number;
  readonly completed: boolean;
}

export interface PlayerState {
  /** Number of claimed routes, in the order of ROUTE_LENGTHS. */
  readonly routes: readonly number[];
  readonly tickets: readonly Ticket[];
  readonly stationsLeft: number;
  readonly longestRoute: boolean;
}

export interface Score {
  readonly routes: number;
  readonly tickets: number;
  readonly stations: number;
  readonly longestRoute: number;
  readonly total: number;
}

export interface Standing {
  readonly color: PlayerColor;
  readonly rank: number;
  readonly score: Score;
}

export type Players = Readonly<Record<PlayerColor, PlayerState>>;

export function emptyPlayer(): PlayerState {
  return { routes: ROUTE_LENGTHS.map(() => 0), tickets: [], stationsLeft: TOTAL_STATIONS, longestRoute: false };
}

export function wagonsLeft(player: PlayerState): number {
  return TOTAL_WAGONS - player.routes.reduce((sum, count, i) => sum + count * ROUTE_LENGTHS[i].length, 0);
}

export function scoreOf(player: PlayerState): Score {
  const routes = player.routes.reduce((sum, count, i) => sum + count * ROUTE_LENGTHS[i].points, 0);
  const tickets = player.tickets.reduce((sum, t) => sum + (t.completed ? t.points : -t.points), 0);
  const stations = player.stationsLeft * POINTS_PER_STATION;
  const longestRoute = player.longestRoute ? LONGEST_ROUTE_POINTS : 0;
  return { routes, tickets, stations, longestRoute, total: routes + tickets + stations + longestRoute };
}

/** A player takes part once anything was entered; otherwise three unused stations alone would rank everyone. */
export function hasEntries(player: PlayerState): boolean {
  return (
    player.routes.some((count) => count > 0) ||
    player.tickets.length > 0 ||
    player.stationsLeft !== TOTAL_STATIONS ||
    player.longestRoute
  );
}

/** Points first, then the official tie-breaks: completed tickets, fewest stations used, longest route. */
function compare(a: PlayerState, b: PlayerState): number {
  const completed = (p: PlayerState) => p.tickets.filter((t) => t.completed).length;
  return (
    scoreOf(b).total - scoreOf(a).total ||
    completed(b) - completed(a) ||
    b.stationsLeft - a.stationsLeft ||
    Number(b.longestRoute) - Number(a.longestRoute)
  );
}

export function standings(players: Players): Standing[] {
  const sorted = PLAYER_COLORS.filter((color) => hasEntries(players[color])).sort((a, b) =>
    compare(players[a], players[b]),
  );
  return sorted.map((color) => ({
    color,
    // Players who are still level after every tie-break share the rank.
    rank: 1 + sorted.findIndex((other) => compare(players[other], players[color]) === 0),
    score: scoreOf(players[color]),
  }));
}
