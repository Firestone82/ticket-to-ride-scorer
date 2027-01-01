/** What each supported Ticket to Ride version plays and scores with. */

export const VERSIONS = ['europe', 'usa', 'usa1910', 'usaMega', 'nordic', 'switzerland', 'custom'] as const;
export type Version = (typeof VERSIONS)[number];

/** The parts of the rules that can be set by hand for a version the app does not know. Zero leaves a bonus out. */
export interface CustomRules {
  readonly wagons: number;
  readonly stations: number;
  readonly longestRoute: number;
  readonly mostTickets: number;
}

export interface Rules extends CustomRules {
  /** Route lengths that exist on the map. */
  readonly lengths: readonly number[];
  /** Ticket values that get a button; any other value can be typed in. */
  readonly ticketValues: readonly number[];
  /** Values of the separate long route tickets, if the version has them. */
  readonly longTicketValues: readonly number[];
  /** Tickets to countries are worth a different number of points completed and failed. */
  readonly countryTickets: boolean;
  /** Points from rules the app does not cover can be added by hand. */
  readonly extraPoints: boolean;
}

export const CUSTOM_LIMITS: Readonly<Record<keyof CustomRules, { min: number; max: number }>> = {
  wagons: { min: 1, max: 99 },
  stations: { min: 0, max: 9 },
  longestRoute: { min: 0, max: 99 },
  mostTickets: { min: 0, max: 99 },
};

export const DEFAULT_CUSTOM_RULES: CustomRules = { wagons: 45, stations: 0, longestRoute: 10, mostTickets: 0 };

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

const USA: Rules = {
  wagons: 45,
  stations: 0,
  longestRoute: 10,
  mostTickets: 0,
  lengths: range(1, 6),
  ticketValues: [...range(4, 13), 16, 17, 20, 21, 22],
  longTicketValues: [],
  countryTickets: false,
  extraPoints: false,
};

const RULES: Readonly<Record<Exclude<Version, 'custom'>, Rules>> = {
  europe: {
    ...USA,
    stations: 3,
    lengths: [1, 2, 3, 4, 6, 8],
    ticketValues: range(5, 13),
    longTicketValues: [20, 21],
  },
  usa: USA,
  // The Globetrotter card takes the place of the longest route there.
  usa1910: { ...USA, longestRoute: 0, mostTickets: 15, ticketValues: range(4, 22) },
  usaMega: { ...USA, mostTickets: 15, ticketValues: range(4, 22) },
  nordic: {
    ...USA,
    wagons: 40,
    longestRoute: 0,
    mostTickets: 10,
    lengths: [1, 2, 3, 4, 5, 6, 9],
    ticketValues: range(5, 24),
  },
  switzerland: { ...USA, wagons: 40, ticketValues: range(2, 15), countryTickets: true },
};

export function rulesOf(version: Version, custom: CustomRules): Rules {
  return version === 'custom'
    ? { ...USA, ...custom, lengths: range(1, 9), ticketValues: range(2, 22), extraPoints: true }
    : RULES[version];
}
