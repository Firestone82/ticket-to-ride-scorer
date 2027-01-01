/** Reads the game kept in the browser, checking every value, since it may be damaged or from an older release. */
import {
  emptyPlayer,
  MAX_EXTRA_POINTS,
  MAX_TICKET_VALUE,
  perPlayer,
  PLAYER_COLORS,
  PlayerColor,
  Players,
  PlayerState,
  ROUTE_POINTS,
  Ticket,
  wagonsUsed,
} from './scoring';
import { readStorage } from './storage';
import { CUSTOM_LIMITS, CustomRules, DEFAULT_CUSTOM_RULES, Rules, rulesOf, Version, VERSIONS } from './versions';

export const GAME_STORAGE_KEY = 'ttr-scorer.game.v2';
/** The first release knew only Europe and kept routes in the order of its six lengths. */
export const OLD_GAME_STORAGE_KEY = 'ttr-scorer.game.v1';
const OLD_LENGTHS = [1, 2, 3, 4, 6, 8];
const OLD_STATIONS = 3;

export interface GameState {
  readonly version: Version;
  /** Kept with every version, so that a custom setup is still there next time. */
  readonly custom: CustomRules;
  readonly active: PlayerColor;
  readonly players: Players;
}

export function newGame(version: Version, custom: CustomRules, active: PlayerColor = 'blue'): GameState {
  return { version, custom, active, players: perPlayer(emptyPlayer) };
}

export function loadGame(): GameState | null {
  for (const [key, read] of [
    [GAME_STORAGE_KEY, readCurrent],
    [OLD_GAME_STORAGE_KEY, readOld],
  ] as const) {
    try {
      const game = read(JSON.parse(readStorage(key) ?? 'null'));
      if (game && isGame(game)) return game;
    } catch {
      // A damaged record: try the next one.
    }
  }
  return null;
}

export const isInteger = (value: unknown, min: number, max: number): value is number =>
  Number.isInteger(value) && (value as number) >= min && (value as number) <= max;

export function isCustomRules(value: unknown): value is CustomRules {
  const rules = value as CustomRules | null;
  return (
    !!rules &&
    (Object.keys(CUSTOM_LIMITS) as (keyof CustomRules)[]).every((key) =>
      isInteger(rules[key], CUSTOM_LIMITS[key].min, CUSTOM_LIMITS[key].max),
    )
  );
}

function readCurrent(saved: GameState | null): GameState | null {
  return saved && { version: saved.version, custom: saved.custom, active: saved.active, players: saved.players };
}

interface OldGame {
  active: PlayerColor;
  players: Record<PlayerColor, { routes: number[]; tickets: Ticket[]; stationsLeft: number; longestRoute: boolean }>;
}

function readOld(saved: OldGame | null): GameState | null {
  return (
    saved && {
      ...newGame('europe', DEFAULT_CUSTOM_RULES, saved.active),
      players: perPlayer((color) => {
        const { routes, tickets, stationsLeft, longestRoute } = saved.players[color];
        return {
          ...emptyPlayer(),
          routes: ROUTE_POINTS.map((_, i) => routes[OLD_LENGTHS.indexOf(i + 1)] ?? 0),
          tickets,
          stationsUsed: OLD_STATIONS - stationsLeft,
          longestRoute,
        };
      }),
    }
  );
}

function isGame(game: GameState): boolean {
  if (!VERSIONS.includes(game.version) || !isCustomRules(game.custom) || !PLAYER_COLORS.includes(game.active)) {
    return false;
  }
  const rules = rulesOf(game.version, game.custom);
  return PLAYER_COLORS.every((color) => isPlayer(game.players[color], rules));
}

function isPlayer(player: PlayerState, rules: Rules): boolean {
  return (
    player.routes.length === ROUTE_POINTS.length &&
    player.routes.every((count, i) => isInteger(count, 0, rules.lengths.includes(i + 1) ? rules.wagons : 0)) &&
    wagonsUsed(player) <= rules.wagons &&
    Array.isArray(player.tickets) &&
    player.tickets.every((t) => isInteger(t.points, 1, MAX_TICKET_VALUE) && typeof t.completed === 'boolean') &&
    isInteger(player.stationsUsed, 0, rules.stations) &&
    typeof player.longestRoute === 'boolean' &&
    isInteger(player.extraPoints, -MAX_EXTRA_POINTS, MAX_EXTRA_POINTS)
  );
}
