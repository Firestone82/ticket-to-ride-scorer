import {
  emptyPlayer,
  hasEntries,
  mostTicketsHolders,
  perPlayer,
  Players,
  PlayerState,
  ROUTE_POINTS,
  scoresOf,
  standings,
  Ticket,
  wagonsUsed,
} from './scoring';
import { DEFAULT_CUSTOM_RULES, rulesOf, Version } from './versions';

/** Routes are given by length: { 6: 1, 8: 1 } is one route of six and one of eight. */
const player = (routes: Record<number, number> = {}, changes: Partial<PlayerState> = {}): PlayerState => ({
  ...emptyPlayer(),
  routes: ROUTE_POINTS.map((_, i) => routes[i + 1] ?? 0),
  ...changes,
});
const game = (changes: Partial<Players>): Players => ({ ...perPlayer(emptyPlayer), ...changes });
const rules = (version: Version) => rulesOf(version, DEFAULT_CUSTOM_RULES);
const blue = (state: PlayerState, version: Version = 'europe') => scoresOf(game({ blue: state }), rules(version)).blue;
const done = (...points: number[]): Ticket[] => points.map((p) => ({ points: p, completed: true }));
const failed = (...points: number[]): Ticket[] => points.map((p) => ({ points: p, completed: false }));

describe('scoring', () => {
  it('scores every route length by the scoring table', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9].map((length) => blue(player({ [length]: 1 })).routes)).toEqual([
      1, 2, 4, 7, 10, 15, 18, 21, 27,
    ]);
  });

  it('counts the wagons on the board', () => {
    expect(wagonsUsed(player({ 1: 2, 4: 1, 9: 1 }))).toBe(15);
  });

  it('adds completed tickets and subtracts the others', () => {
    expect(blue(player({}, { tickets: [...done(21, 8), ...failed(12)] })).tickets).toBe(17);
  });

  it('adds 4 points per station left and 10 for the longest route in Europe', () => {
    expect(blue(player({ 6: 1, 8: 1 }, { stationsUsed: 1, longestRoute: true }))).toEqual({
      routes: 36,
      tickets: 0,
      stations: 8,
      longestRoute: 10,
      mostTickets: 0,
      extraPoints: 0,
      total: 54,
    });
  });

  it('can end below zero', () => {
    expect(blue(player({}, { stationsUsed: 3, tickets: failed(20) })).total).toBe(-20);
  });
});

describe('versions', () => {
  const state = player({ 5: 2 }, { tickets: done(10), longestRoute: true });

  it.each<[Version, number, number, number]>([
    ['europe', 12, 10, 0],
    ['usa', 0, 10, 0],
    ['usa1910', 0, 0, 15],
    ['usaMega', 0, 10, 15],
    ['nordic', 0, 0, 10],
    ['switzerland', 0, 10, 0],
  ])('%s gives its own bonuses', (version, stations, longestRoute, mostTickets) => {
    expect(blue(state, version)).toMatchObject({ stations, longestRoute, mostTickets, routes: 20, tickets: 10 });
  });

  it('knows the wagons and route lengths of each map', () => {
    expect(rules('europe')).toMatchObject({ wagons: 45, lengths: [1, 2, 3, 4, 6, 8] });
    expect(rules('usa')).toMatchObject({ wagons: 45, lengths: [1, 2, 3, 4, 5, 6] });
    expect(rules('nordic')).toMatchObject({ wagons: 40, lengths: [1, 2, 3, 4, 5, 6, 9] });
    expect(rules('switzerland')).toMatchObject({ wagons: 40, lengths: [1, 2, 3, 4, 5, 6] });
  });

  it('takes the rules of a custom version as they were set', () => {
    const custom = rulesOf('custom', { wagons: 35, stations: 2, longestRoute: 7, mostTickets: 3 });
    const score = scoresOf(game({ blue: { ...state, extraPoints: -5 } }), custom).blue;
    expect(score).toMatchObject({ stations: 8, longestRoute: 7, mostTickets: 3, extraPoints: -5, total: 43 });
  });
});

describe('most completed tickets', () => {
  it('goes to everyone tied for it, by number and not by points', () => {
    const players = game({
      blue: player({}, { tickets: [...done(5, 6), ...failed(20)] }),
      red: player({}, { tickets: done(9, 10) }),
      green: player({}, { tickets: done(22) }),
    });
    expect(mostTicketsHolders(players)).toEqual(['blue', 'red']);
    expect(scoresOf(players, rules('usaMega')).green.mostTickets).toBe(0);
  });

  it('goes to nobody without a completed ticket', () => {
    expect(mostTicketsHolders(game({ blue: player({}, { tickets: failed(5) }) }))).toEqual([]);
  });
});

describe('standings', () => {
  const ranks = (players: Players, version: Version = 'europe') =>
    standings(players, rules(version)).map((s) => [s.color, s.rank, s.score.total]);

  it('leaves out players without any entry', () => {
    expect(hasEntries(player())).toBe(false);
    expect(ranks(game({ red: player({}, { stationsUsed: 1 }) }))).toEqual([['red', 1, 8]]);
  });

  it('breaks a tie by completed tickets', () => {
    expect(ranks(game({ blue: player({ 6: 1 }), red: player({ 1: 2, 2: 1 }, { tickets: done(11) }) }))).toEqual([
      ['red', 1, 27],
      ['blue', 2, 27],
    ]);
  });

  it('then by the fewest stations used', () => {
    expect(ranks(game({ blue: player({ 1: 1, 3: 1 }, { stationsUsed: 1 }), red: player({ 1: 1 }) }))).toEqual([
      ['red', 1, 13],
      ['blue', 2, 13],
    ]);
  });

  it('then by the longest route', () => {
    expect(ranks(game({ blue: player({ 5: 1 }), red: player({}, { longestRoute: true }) }), 'usa')).toEqual([
      ['red', 1, 10],
      ['blue', 2, 10],
    ]);
  });

  it('shares the rank when players are level after every tie-break', () => {
    expect(ranks(game({ blue: player({ 2: 2 }), red: player({ 3: 1 }), green: player({ 1: 1 }) }))).toEqual([
      ['blue', 1, 16],
      ['red', 1, 16],
      ['green', 3, 13],
    ]);
  });
});
