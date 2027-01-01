import { computed, effect, Injectable, signal } from '@angular/core';
import {
  emptyPlayer,
  hasEntries,
  MAX_TICKET_VALUE,
  PLAYER_COLORS,
  PlayerColor,
  Players,
  PlayerState,
  ROUTE_LENGTHS,
  scoreOf,
  standings,
  Ticket,
  TOTAL_STATIONS,
  wagonsLeft,
} from './scoring';
import { readStorage, writeStorage } from './storage';

export const GAME_STORAGE_KEY = 'ttr-scorer.game.v1';
const HISTORY_LIMIT = 100;

interface GameState {
  readonly active: PlayerColor;
  readonly players: Players;
}

function newGame(active: PlayerColor = 'blue'): GameState {
  return { active, players: Object.fromEntries(PLAYER_COLORS.map((c) => [c, emptyPlayer()])) as unknown as Players };
}

const isCount = (value: unknown, max: number): value is number =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) <= max;

function isTicket(value: unknown): value is Ticket {
  const ticket = value as Ticket | null;
  return !!ticket && isCount(ticket.points, MAX_TICKET_VALUE) && typeof ticket.completed === 'boolean';
}

function isPlayer(value: unknown): value is PlayerState {
  const player = value as PlayerState | null;
  return (
    !!player &&
    Array.isArray(player.routes) &&
    player.routes.length === ROUTE_LENGTHS.length &&
    player.routes.every((count) => isCount(count, 45)) &&
    wagonsLeft(player) >= 0 &&
    Array.isArray(player.tickets) &&
    player.tickets.every(isTicket) &&
    isCount(player.stationsLeft, TOTAL_STATIONS) &&
    typeof player.longestRoute === 'boolean'
  );
}

function load(): GameState {
  try {
    const saved = JSON.parse(readStorage(GAME_STORAGE_KEY) ?? 'null') as GameState | null;
    if (saved && PLAYER_COLORS.includes(saved.active) && PLAYER_COLORS.every((c) => isPlayer(saved.players?.[c]))) {
      return { active: saved.active, players: saved.players };
    }
  } catch {
    // A damaged record: start over.
  }
  return newGame();
}

/** The game being scored: every change goes through here, is kept in the browser and can be undone. */
@Injectable({ providedIn: 'root' })
export class GameStore {
  private readonly state = signal<GameState>(load());
  private readonly history = signal<readonly GameState[]>([]);

  readonly active = computed(() => this.state().active);
  readonly players = computed(() => this.state().players);
  readonly player = computed(() => this.players()[this.active()]);
  readonly score = computed(() => scoreOf(this.player()));
  readonly wagonsLeft = computed(() => wagonsLeft(this.player()));
  readonly standings = computed(() => standings(this.players()));
  readonly canUndo = computed(() => this.history().length > 0);
  readonly isEmpty = computed(() => !PLAYER_COLORS.some((c) => hasEntries(this.players()[c])));

  constructor() {
    effect(() => writeStorage(GAME_STORAGE_KEY, JSON.stringify(this.state())));
  }

  select(color: PlayerColor): void {
    this.state.update((s) => ({ ...s, active: color }));
  }

  addRoute(index: number): void {
    if (ROUTE_LENGTHS[index].length <= this.wagonsLeft()) {
      this.changeRoute(index, 1);
    }
  }

  removeRoute(index: number): void {
    if (this.player().routes[index] > 0) {
      this.changeRoute(index, -1);
    }
  }

  addTicket(points: number, completed: boolean): void {
    if (isCount(points, MAX_TICKET_VALUE) && points > 0) {
      this.change({ tickets: [...this.player().tickets, { points, completed }] });
    }
  }

  toggleTicket(index: number): void {
    this.change({
      tickets: this.player().tickets.map((t, i) => (i === index ? { ...t, completed: !t.completed } : t)),
    });
  }

  removeTicket(index: number): void {
    this.change({ tickets: this.player().tickets.filter((_, i) => i !== index) });
  }

  setStationsLeft(count: number): void {
    if (isCount(count, TOTAL_STATIONS) && count !== this.player().stationsLeft) {
      this.change({ stationsLeft: count });
    }
  }

  /** Several players may hold it: everyone tied for the longest route gets the bonus. */
  toggleLongestRoute(): void {
    this.change({ longestRoute: !this.player().longestRoute });
  }

  undo(): void {
    const previous = this.history().at(-1);
    if (previous) {
      this.history.update((h) => h.slice(0, -1));
      this.state.set(previous);
    }
  }

  reset(): void {
    this.commit(newGame(this.active()));
  }

  private changeRoute(index: number, by: number): void {
    this.change({ routes: this.player().routes.map((count, i) => (i === index ? count + by : count)) });
  }

  private change(changes: Partial<PlayerState>): void {
    const { active, players } = this.state();
    this.commit({ active, players: { ...players, [active]: { ...players[active], ...changes } } });
  }

  private commit(next: GameState): void {
    this.history.update((h) => [...h, this.state()].slice(-HISTORY_LIMIT));
    this.state.set(next);
  }
}
