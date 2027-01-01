import { TestBed } from '@angular/core/testing';
import { GAME_STORAGE_KEY, GameStore } from './game-store';

describe('GameStore', () => {
  beforeEach(() => localStorage.clear());

  const create = () => TestBed.inject(GameStore);

  it('starts with three stations and nothing else', () => {
    expect(create().score()).toEqual({ routes: 0, tickets: 0, stations: 12, longestRoute: 0, total: 12 });
  });

  it('does not let a player use more than 45 wagons', () => {
    const store = create();
    for (let i = 0; i < 7; i++) store.addRoute(5);
    expect(store.player().routes[5]).toBe(5);
    expect(store.wagonsLeft()).toBe(5);
  });

  it('keeps every player apart', () => {
    const store = create();
    store.addRoute(4);
    store.select('red');
    expect(store.score().routes).toBe(0);
    store.addTicket(8, false);
    store.select('blue');
    expect(store.score()).toMatchObject({ routes: 15, tickets: 0 });
  });

  it('switches a ticket between completed and failed', () => {
    const store = create();
    store.addTicket(12, true);
    store.toggleTicket(0);
    expect(store.score().tickets).toBe(-12);
    store.removeTicket(0);
    expect(store.player().tickets).toEqual([]);
  });

  it('ignores ticket values that make no sense', () => {
    const store = create();
    for (const value of [0, -3, 2.5, NaN, 100]) store.addTicket(value, true);
    expect(store.player().tickets).toEqual([]);
  });

  it('undoes changes and a new game, going back to the player they belong to', () => {
    const store = create();
    store.addRoute(3);
    store.select('green');
    store.reset();
    expect(store.isEmpty()).toBe(true);
    store.undo();
    expect(store.active()).toBe('green');
    store.undo();
    expect(store.active()).toBe('blue');
    expect(store.score().routes).toBe(0);
    expect(store.canUndo()).toBe(false);
  });

  it('remembers the game between visits', () => {
    const store = create();
    store.select('yellow');
    store.setStationsLeft(1);
    store.toggleLongestRoute();
    TestBed.tick();
    TestBed.resetTestingModule();
    expect(create().active()).toBe('yellow');
    expect(create().score().total).toBe(14);
  });

  it.each(['{', '{"active":"pink"}', '{"active":"blue","players":{"blue":{}}}'])(
    'starts over when the saved game is damaged: %s',
    (saved) => {
      localStorage.setItem(GAME_STORAGE_KEY, saved);
      expect(create().isEmpty()).toBe(true);
    },
  );
});
