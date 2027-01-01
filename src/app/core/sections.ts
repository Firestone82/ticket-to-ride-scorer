/** The parts of the page, in order; the names are also keys of their titles in the messages. */
export const SECTIONS = ['routes', 'tickets', 'bonuses', 'results'] as const;
export type Section = (typeof SECTIONS)[number];
