import { computed, DOCUMENT, effect, inject, Injectable, signal } from '@angular/core';
import { PlayerColor } from './scoring';
import { readStorage, writeStorage } from './storage';

export const LANGUAGES = ['en', 'cs'] as const;
export type Language = (typeof LANGUAGES)[number];

export const LANGUAGE_STORAGE_KEY = 'ttr-scorer.language';

interface Plural {
  one: string;
  few?: string;
  other: string;
}

interface Messages {
  appTitle: string;
  language: string;
  colors: Record<PlayerColor, string>;
  player: string;
  notPlaying: string;
  points: Plural;
  wagonsLeft: Plural;
  sections: string;
  routes: string;
  tickets: string;
  bonuses: string;
  results: string;
  stations: string;
  stationsLeft: string;
  stationsHint: string;
  longestRoute: string;
  longestRouteHint: string;
  longestRouteHolders: string;
  addRoute: string;
  removeRoute: string;
  completed: string;
  failed: string;
  addAs: string;
  ticketValue: string;
  otherValue: string;
  add: string;
  noTickets: string;
  toggleHint: string;
  markCompleted: string;
  markFailed: string;
  removeTicket: string;
  noResults: string;
  tieHint: string;
  undo: string;
  newGame: string;
  confirmNewGame: string;
}

const EN: Messages = {
  appTitle: 'Ticket to Ride Scorer',
  language: 'Language',
  colors: { blue: 'Blue', red: 'Red', green: 'Green', yellow: 'Yellow', black: 'Black' },
  player: 'Player',
  notPlaying: 'nothing entered yet',
  points: { one: 'point', other: 'points' },
  wagonsLeft: { one: '{n} train left', other: '{n} trains left' },
  sections: 'Sections',
  routes: 'Routes',
  tickets: 'Tickets',
  bonuses: 'Bonuses',
  results: 'Results',
  stations: 'Stations',
  stationsLeft: 'Stations left',
  stationsHint: '4 points for every station you did not build',
  longestRoute: 'Longest route',
  longestRouteHint: '10 points; in a tie, mark it for every tied player',
  longestRouteHolders: 'Also marked for: {players}',
  addRoute: 'Add a route of length {n}',
  removeRoute: 'Remove a route of length {n}',
  completed: 'Completed',
  failed: 'Not completed',
  addAs: 'Add tickets as',
  ticketValue: 'Ticket for {n}',
  otherValue: 'Other value',
  add: 'Add',
  noTickets: 'Tap the value printed on a ticket to add it.',
  toggleHint: 'Tap a ticket to switch it between completed and not completed.',
  markCompleted: 'Ticket for {n}, not completed. Mark as completed',
  markFailed: 'Ticket for {n}, completed. Mark as not completed',
  removeTicket: 'Remove the ticket for {n}',
  noResults: 'The ranking appears once you enter something for a player.',
  tieHint: 'Ties: more completed tickets, then fewer stations used, then the longest route.',
  undo: 'Undo',
  newGame: 'New game',
  confirmNewGame: 'Clear everything?',
};

const CS: Messages = {
  appTitle: 'Počítadlo Ticket to Ride',
  language: 'Jazyk',
  colors: { blue: 'Modrý', red: 'Červený', green: 'Zelený', yellow: 'Žlutý', black: 'Černý' },
  player: 'Hráč',
  notPlaying: 'zatím nic nezadáno',
  points: { one: 'bod', few: 'body', other: 'bodů' },
  wagonsLeft: { one: 'Zbývá {n} vagónek', few: 'Zbývají {n} vagónky', other: 'Zbývá {n} vagónků' },
  sections: 'Části',
  routes: 'Tratě',
  tickets: 'Jízdenky',
  bonuses: 'Bonusy',
  results: 'Výsledky',
  stations: 'Stanice',
  stationsLeft: 'Zbývající stanice',
  stationsHint: '4 body za každou nepostavenou stanici',
  longestRoute: 'Nejdelší trasa',
  longestRouteHint: '10 bodů, při shodě ji označ u všech hráčů',
  longestRouteHolders: 'Označená je i u: {players}',
  addRoute: 'Přidat trať délky {n}',
  removeRoute: 'Ubrat trať délky {n}',
  completed: 'Splněné',
  failed: 'Nesplněné',
  addAs: 'Přidávat jízdenky jako',
  ticketValue: 'Jízdenka za {n}',
  otherValue: 'Jiná hodnota',
  add: 'Přidat',
  noTickets: 'Klepni na hodnotu z jízdenky a přidá se.',
  toggleHint: 'Klepnutím na jízdenku přepneš splněnou a nesplněnou.',
  markCompleted: 'Jízdenka za {n}, nesplněná. Označit jako splněnou',
  markFailed: 'Jízdenka za {n}, splněná. Označit jako nesplněnou',
  removeTicket: 'Odebrat jízdenku za {n}',
  noResults: 'Pořadí se objeví, jakmile u některého hráče něco zadáš.',
  tieHint: 'Při shodě rozhoduje víc splněných jízdenek, pak méně použitých stanic a nakonec nejdelší trasa.',
  undo: 'Zpět',
  newGame: 'Nová hra',
  confirmNewGame: 'Opravdu smazat vše?',
};

const MESSAGES: Record<Language, Messages> = { en: EN, cs: CS };

type KeysOf<T> = { [K in keyof Messages]: Messages[K] extends T ? K : never }[keyof Messages];

const isLanguage = (value: string | null | undefined): value is Language => LANGUAGES.includes(value as Language);

@Injectable({ providedIn: 'root' })
export class I18n {
  private readonly document = inject(DOCUMENT);
  private readonly plurals = computed(() => new Intl.PluralRules(this.language()));

  readonly language = signal<Language>(this.initialLanguage());
  readonly t = computed(() => MESSAGES[this.language()]);

  constructor() {
    effect(() => {
      this.document.documentElement.lang = this.language();
      this.document.title = this.t().appTitle;
    });
  }

  use(language: Language): void {
    this.language.set(language);
    writeStorage(LANGUAGE_STORAGE_KEY, language);
  }

  /** Fills the {name} places of a message. */
  format(key: KeysOf<string>, values: Record<string, string | number>): string {
    return fill(this.t()[key], values);
  }

  plural(key: KeysOf<Plural>, n: number): string {
    const forms = this.t()[key];
    const form = this.plurals().select(n);
    return fill((form === 'one' || form === 'few' ? forms[form] : undefined) ?? forms.other, { n });
  }

  /** The language picked last time, else the browser's, else English. */
  private initialLanguage(): Language {
    const saved = readStorage(LANGUAGE_STORAGE_KEY);
    if (isLanguage(saved)) return saved;
    const preferred = this.document.defaultView?.navigator.languages ?? [];
    return preferred.map((tag) => tag.slice(0, 2).toLowerCase()).find(isLanguage) ?? 'en';
  }
}

function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match));
}
