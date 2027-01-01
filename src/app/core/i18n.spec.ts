import { TestBed } from '@angular/core/testing';
import { I18n, LANGUAGE_STORAGE_KEY } from './i18n';

describe('I18n', () => {
  beforeEach(() => localStorage.clear());

  it('uses the Czech plural forms', () => {
    const i18n = TestBed.inject(I18n);
    i18n.use('cs');
    expect([0, 1, 2, 4, 5, 21, -3].map((n) => i18n.plural('points', n))).toEqual([
      'bodů',
      'bod',
      'body',
      'body',
      'bodů',
      'bodů',
      'body',
    ]);
    expect(i18n.plural('wagonsLeft', 3)).toBe('Zbývají 3 vagónky');
  });

  it('uses the English plural forms', () => {
    const i18n = TestBed.inject(I18n);
    i18n.use('en');
    expect(i18n.plural('wagonsLeft', 1)).toBe('1 train left');
    expect(i18n.plural('wagonsLeft', 2)).toBe('2 trains left');
  });

  it('remembers the language and sets it on the page', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'cs');
    const i18n = TestBed.inject(I18n);
    TestBed.tick();
    expect(i18n.language()).toBe('cs');
    expect(document.documentElement.lang).toBe('cs');
    expect(document.title).toBe('Počítadlo Ticket to Ride');
  });
});
