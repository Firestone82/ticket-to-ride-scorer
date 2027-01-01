import {
  emptyPlayer,
  hasEntries,
  PLAYER_COLORS,
  Players,
  PlayerState,
  scoreOf,
  standings,
  wagonsLeft,
} from './scoring';

const player = (changes: Partial<PlayerState> = {}): PlayerState => ({ ...emptyPlayer(), ...changes });

const game = (changes: Partial<Players>): Players =>
  ({ ...Object.fromEntries(PLAYER_COLORS.map((c) => [c, emptyPlayer()])), ...changes }) as Players;

describe('scoring', () => {
  it('scores every route length by the scoring table', () => {
    const points = [0, 1, 2, 3, 4, 5].map(
      (i) => scoreOf(player({ routes: emptyPlayer().routes.map((_, j) => (i === j ? 1 : 0)) })).routes,
    );
    expect(points).toEqual([1, 2, 4, 7, 15, 21]);
  });

  it('counts the wagons left', () => {
    expect(wagonsLeft(player())).toBe(45);
    expect(wagonsLeft(player({ routes: [1, 1, 1, 1, 1, 1] }))).toBe(21);
  });

  it('adds completed tickets and subtracts the others', () => {
    const tickets = [
      { points: 21, completed: true },
      { points: 8, completed: true },
      { points: 12, completed: false },
    ];
    expect(scoreOf(player({ tickets })).tickets).toBe(17);
  });

  it('adds 4 points per station left and 10 for the longest route', () => {
    const score = scoreOf(player({ routes: [0, 0, 0, 0, 1, 1], stationsLeft: 2, longestRoute: true }));
    expect(score).toEqual({ routes: 36, tickets: 0, stations: 8, longestRoute: 10, total: 54 });
  });

  it('can end below zero', () => {
    expect(scoreOf(player({ stationsLeft: 0, tickets: [{ points: 20, completed: false }] })).total).toBe(-20);
  });
});

describe('standings', () => {
  it('leaves out players without any entry', () => {
    expect(hasEntries(player())).toBe(false);
    expect(standings(game({ red: player({ stationsLeft: 2 }) })).map((s) => s.color)).toEqual(['red']);
  });

  it('breaks a tie by completed tickets', () => {
    const result = standings(
      game({
        blue: player({ routes: [0, 0, 0, 0, 1, 0] }), // 15 + 12
        red: player({ routes: [2, 1, 0, 0, 0, 0], tickets: [{ points: 11, completed: true }] }), // 4 + 11 + 12
      }),
    );
    expect(result.map((s) => [s.color, s.rank, s.score.total])).toEqual([
      ['red', 1, 27],
      ['blue', 2, 27],
    ]);
  });

  it('shares the rank when players are level after every tie-break', () => {
    const result = standings(
      game({
        blue: player({ routes: [0, 2, 0, 0, 0, 0], stationsLeft: 2 }), // 4 + 8
        red: player({ routes: [0, 0, 1, 0, 0, 0], stationsLeft: 2 }), // 4 + 8
        yellow: player({
          tickets: [
            { points: 5, completed: true },
            { points: 5, completed: false },
          ],
        }), // 0 + 12, one completed ticket
      }),
    );
    expect(result.map((s) => [s.color, s.rank])).toEqual([
      ['yellow', 1],
      ['blue', 2],
      ['red', 2],
    ]);
  });

  it('then breaks it by the fewest stations used', () => {
    const result = standings(
      game({
        blue: player({ routes: [1, 0, 1, 0, 0, 0], stationsLeft: 2 }), // 5 + 8
        red: player({ routes: [1, 0, 0, 0, 0, 0], stationsLeft: 3 }), // 1 + 12
      }),
    );
    expect(result.map((s) => [s.color, s.rank])).toEqual([
      ['red', 1],
      ['blue', 2],
    ]);
  });
});
