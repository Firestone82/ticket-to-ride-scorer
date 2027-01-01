import { TestBed } from '@angular/core/testing';
import { GameStore } from './game-store';
import { GAME_STORAGE_KEY, OLD_GAME_STORAGE_KEY } from './saved-game';

describe('GameStore', () => {
  beforeEach(() => localStorage.clear());

  const create = () => TestBed.inject(GameStore);
  const reopen = () => {
    TestBed.tick();
    TestBed.resetTestingModule();
    return create();
  };

  it('starts with Europe and three stations', () => {
    const store = create();
    expect(store.isFirstVisit).toBe(true);
    expect(store.version()).toBe('europe');
    expect(store.score().total).toBe(12);
  });

  it('does not let a player use more wagons than the version has', () => {
    const store = create();
    for (let i = 0; i < 7; i++) store.addRoute(8);
    expect(store.player().routes[7]).toBe(5);
    expect(store.wagonsLeft()).toBe(5);

    store.start('nordic');
    for (let i = 0; i < 7; i++) store.addRoute(9);
    expect(store.player().routes[8]).toBe(4);
    expect(store.wagonsLeft()).toBe(4);
  });

  it('ignores route lengths the map does not have', () => {
    const store = create();
    store.addRoute(5);
    expect(store.isEmpty()).toBe(true);
    store.start('usa');
    store.addRoute(5);
    store.addRoute(8);
    expect(store.score().routes).toBe(10);
  });

  it('keeps every player apart', () => {
    const store = create();
    store.addRoute(6);
    store.select('red');
    expect(store.score().routes).toBe(0);
    store.addTicket(8, false);
    store.select('blue');
    expect(store.score()).toMatchObject({ routes: 15, tickets: 0 });
  });

  it('moves the most tickets bonus as tickets are entered', () => {
    const store = create();
    store.start('usa1910');
    store.addTicket(10, true);
    expect(store.score().mostTickets).toBe(15);
    store.select('red');
    store.addTicket(4, true);
    store.addTicket(4, true);
    expect(store.scores().red.mostTickets).toBe(15);
    expect(store.scores().blue.mostTickets).toBe(0);
  });

  it('switches a ticket between completed and failed', () => {
    const store = create();
    store.addTicket(12, true);
    store.toggleTicket(0);
    expect(store.score().tickets).toBe(-12);
    store.removeTicket(0);
    expect(store.player().tickets).toEqual([]);
  });

  it('ignores values that make no sense', () => {
    const store = create();
    for (const value of [0, -3, 2.5, NaN, 100]) store.addTicket(value, true);
    store.setStationsLeft(4);
    store.setExtraPoints(NaN);
    store.start('custom', { wagons: 0, stations: 0, longestRoute: 0, mostTickets: 0 });
    expect(store.isEmpty()).toBe(true);
    expect(store.version()).toBe('europe');
  });

  it('undoes changes and a new game with its version, going back to the player they belong to', () => {
    const store = create();
    store.addRoute(4);
    store.select('green');
    store.start('usa');
    expect(store.isEmpty()).toBe(true);
    store.undo();
    expect([store.active(), store.version()]).toEqual(['green', 'europe']);
    store.undo();
    expect(store.active()).toBe('blue');
    expect(store.score().routes).toBe(0);
    expect(store.canUndo()).toBe(false);
  });

  it('redoes what was undone, until something else changes', () => {
    const store = create();
    expect(store.canRedo()).toBe(false);
    store.addRoute(4);
    store.select('red');
    store.addRoute(6);
    store.undo();
    store.undo();
    store.redo();
    expect(store.scores().blue.routes).toBe(7);
    expect(store.canRedo()).toBe(true);
    store.redo();
    expect([store.active(), store.score().routes, store.canRedo()]).toEqual(['red', 15, false]);
    store.undo();
    expect(store.score().routes).toBe(0);
    store.addRoute(1);
    expect(store.canRedo()).toBe(false);
    store.redo();
    expect(store.score().routes).toBe(1);
  });

  it('redoes a new game', () => {
    const store = create();
    store.addRoute(4);
    store.start('usa');
    store.undo();
    store.redo();
    expect([store.version(), store.isEmpty()]).toEqual(['usa', true]);
  });

  it('remembers the game and its version between visits', () => {
    const store = create();
    store.start('custom', { wagons: 35, stations: 1, longestRoute: 0, mostTickets: 5 });
    store.select('yellow');
    store.addTicket(7, true);
    store.setExtraPoints(20);
    const again = reopen();
    expect(again.isFirstVisit).toBe(false);
    expect([again.version(), again.active(), again.rules().wagons]).toEqual(['custom', 'yellow', 35]);
    expect(again.score().total).toBe(7 + 5 + 4 + 20);
  });

  it('carries over a game saved by the first release', () => {
    const empty = { routes: [0, 0, 0, 0, 0, 0], tickets: [], stationsLeft: 3, longestRoute: false };
    const red = { routes: [1, 0, 0, 0, 2, 1], tickets: [{ points: 8, completed: true }], stationsLeft: 1 };
    localStorage.setItem(
      OLD_GAME_STORAGE_KEY,
      JSON.stringify({
        active: 'red',
        players: {
          blue: empty,
          red: { ...empty, ...red, longestRoute: true },
          green: empty,
          yellow: empty,
          black: empty,
        },
      }),
    );
    const store = create();
    expect(store.isFirstVisit).toBe(false);
    expect(store.active()).toBe('red');
    expect(store.player().routes).toEqual([1, 0, 0, 0, 0, 2, 0, 1, 0]);
    expect(store.score()).toMatchObject({ routes: 52, tickets: 8, stations: 4, longestRoute: 10, total: 74 });
  });

  it.each(['{', '{"version":"mars"}', '{"version":"europe","active":"blue","players":{"blue":{}}}'])(
    'starts over when the saved game is damaged: %s',
    (saved) => {
      localStorage.setItem(GAME_STORAGE_KEY, saved);
      localStorage.setItem(OLD_GAME_STORAGE_KEY, saved);
      expect(create().isFirstVisit).toBe(true);
    },
  );
});
