import { computed, effect, Injectable, signal } from '@angular/core';
import { GAME_STORAGE_KEY, GameState, isCustomRules, isInteger, loadGame, newGame } from './saved-game';
import {
  hasEntries,
  MAX_EXTRA_POINTS,
  MAX_TICKET_VALUE,
  PLAYER_COLORS,
  PlayerColor,
  PlayerState,
  scoresOf,
  standings,
  wagonsUsed,
} from './scoring';
import { writeStorage } from './storage';
import { CustomRules, DEFAULT_CUSTOM_RULES, rulesOf, Version } from './versions';

const HISTORY_LIMIT = 100;

/** The game being scored: every change goes through here, is kept in the browser and can be undone. */
@Injectable({ providedIn: 'root' })
export class GameStore {
  private readonly saved = loadGame();
  private readonly state = signal<GameState>(this.saved ?? newGame('europe', DEFAULT_CUSTOM_RULES));
  private readonly starts = signal(0);
  private readonly history = signal<readonly GameState[]>([]);
  /** What was undone, the next one to bring back last. */
  private readonly undone = signal<readonly GameState[]>([]);

  /** Nothing was saved yet, so the version has not been picked either. */
  readonly isFirstVisit = !this.saved;

  /** Changes with every new game and every other player: a moment to put the panels back to their defaults. */
  readonly turn = computed(() => `${this.starts()}/${this.state().active}`);

  readonly version = computed(() => this.state().version);
  readonly custom = computed(() => this.state().custom);
  readonly rules = computed(() => rulesOf(this.version(), this.custom()));

  readonly active = computed(() => this.state().active);
  readonly players = computed(() => this.state().players);
  readonly player = computed(() => this.players()[this.active()]);
  readonly scores = computed(() => scoresOf(this.players(), this.rules()));
  readonly score = computed(() => this.scores()[this.active()]);
  readonly wagonsLeft = computed(() => this.rules().wagons - wagonsUsed(this.player()));
  readonly standings = computed(() => standings(this.players(), this.rules()));
  readonly canUndo = computed(() => this.history().length > 0);
  readonly canRedo = computed(() => this.undone().length > 0);
  readonly isEmpty = computed(() => !PLAYER_COLORS.some((color) => hasEntries(this.players()[color])));

  constructor() {
    effect(() => writeStorage(GAME_STORAGE_KEY, JSON.stringify(this.state())));
  }

  /** Clears everything and starts over with the given version. */
  start(version: Version, custom: CustomRules = this.custom()): void {
    if (isCustomRules(custom)) {
      this.commit(newGame(version, custom, this.active()));
      this.starts.update((count) => count + 1);
    }
  }

  select(color: PlayerColor): void {
    this.state.update((state) => ({ ...state, active: color }));
  }

  addRoute(length: number): void {
    if (this.rules().lengths.includes(length) && length <= this.wagonsLeft()) {
      this.changeRoute(length, 1);
    }
  }

  removeRoute(length: number): void {
    if (this.player().routes[length - 1] > 0) {
      this.changeRoute(length, -1);
    }
  }

  addTicket(points: number, completed: boolean): void {
    if (isInteger(points, 1, MAX_TICKET_VALUE)) {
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
    const stationsUsed = this.rules().stations - count;
    if (isInteger(stationsUsed, 0, this.rules().stations) && stationsUsed !== this.player().stationsUsed) {
      this.change({ stationsUsed });
    }
  }

  /** Several players may hold it: everyone tied for the longest route gets the bonus. */
  toggleLongestRoute(): void {
    this.change({ longestRoute: !this.player().longestRoute });
  }

  setExtraPoints(extraPoints: number): void {
    if (isInteger(extraPoints, -MAX_EXTRA_POINTS, MAX_EXTRA_POINTS) && extraPoints !== this.player().extraPoints) {
      this.change({ extraPoints });
    }
  }

  undo(): void {
    const previous = this.history().at(-1);
    if (previous) {
      this.undone.update((undone) => [...undone, this.state()]);
      this.history.update((history) => history.slice(0, -1));
      this.state.set(previous);
    }
  }

  redo(): void {
    const next = this.undone().at(-1);
    if (next) {
      this.history.update((history) => [...history, this.state()]);
      this.undone.update((undone) => undone.slice(0, -1));
      this.state.set(next);
    }
  }

  private changeRoute(length: number, by: number): void {
    this.change({ routes: this.player().routes.map((count, i) => (i === length - 1 ? count + by : count)) });
  }

  private change(changes: Partial<PlayerState>): void {
    const { active, players } = this.state();
    this.commit({ ...this.state(), players: { ...players, [active]: { ...players[active], ...changes } } });
  }

  /** A new change leaves nothing to redo. */
  private commit(next: GameState): void {
    this.undone.set([]);
    this.history.update((history) => [...history, this.state()].slice(-HISTORY_LIMIT));
    this.state.set(next);
  }
}
