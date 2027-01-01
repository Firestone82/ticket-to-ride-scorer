import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { I18n } from './core/i18n';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let page: HTMLElement;

  beforeEach(async () => {
    // jsdom has no modal dialogs.
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
    };
    HTMLElement.prototype.scrollIntoView = () => undefined;
    localStorage.clear();
    TestBed.inject(I18n).use('en');
    fixture = TestBed.createComponent(App);
    page = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  const click = async (name: string) => {
    const button = [...page.querySelectorAll('button')].find(
      (b) => (b.getAttribute('aria-label') ?? b.textContent?.trim()) === name,
    );
    if (!button) throw new Error(`No button "${name}"`);
    button.click();
    await fixture.whenStable();
  };
  const pick = async (version: string) => {
    page.querySelector<HTMLInputElement>(`input[value=${version}]`)?.click();
    await fixture.whenStable();
    page.querySelector('dialog form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };
  const isDialogOpen = () => page.querySelector('dialog')?.open;
  const total = () => page.querySelector('.total')?.textContent;
  const has = (selector: string) => !!page.querySelector(selector);

  it('asks for the version on the first visit', async () => {
    expect(isDialogOpen()).toBe(true);
    await pick('usa');
    expect(isDialogOpen()).toBe(false);
    expect(page.querySelector('.title button')?.textContent).toContain('USA');
  });

  it('scores a whole game of Europe', async () => {
    await pick('europe');
    await click('Add a route of length 8, 21 points');
    await click('Add a route of length 6, 15 points');
    await click('Ticket for 20');
    await click('Ticket for 7');
    await click('Ticket for 7, completed. Mark as not completed');
    page.querySelectorAll<HTMLButtonElement>('.stations button')[1].click();
    page.querySelector<HTMLButtonElement>('.longest')?.click();
    await fixture.whenStable();
    // 36 for routes, 20 - 7 for tickets, 4 for a station, 10 for the longest route
    expect(total()).toBe('63');
  });

  it('scores a whole game of USA 1910 Mega', async () => {
    await pick('usaMega');
    expect(has('app-stations-picker')).toBe(false);
    await click('Add a route of length 5, 10 points');
    await click('Ticket for 22');
    page.querySelector<HTMLButtonElement>('.longest')?.click();
    await fixture.whenStable();
    expect(page.querySelector('app-most-tickets')?.textContent).toContain('Blue (1)');
    expect(total()).toBe(String(10 + 22 + 10 + 15));
  });

  it('offers only the bonuses of the version', async () => {
    await pick('nordic');
    expect([has('app-longest-route-switch'), has('app-most-tickets'), has('app-extra-points')]).toEqual([
      false,
      true,
      false,
    ]);
  });

  it('starts a custom game with its own rules and extra points', async () => {
    page.querySelector<HTMLInputElement>('input[value=custom]')?.click();
    await fixture.whenStable();
    const type = async (id: string, value: string) => {
      const input = page.querySelector<HTMLInputElement>(`#${id}`);
      if (!input) throw new Error(`No field ${id}`);
      input.value = value;
      input.dispatchEvent(new Event('change'));
      await fixture.whenStable();
    };
    await type('custom-wagons', '35');
    await type('custom-longestRoute', '0');
    await pick('custom');
    expect(has('app-longest-route-switch')).toBe(false);
    expect(page.querySelector('app-wagon-bar')?.textContent).toContain('35 trains left');
    await type('extra-points', '-8');
    expect(total()).toBe('−8');
  });

  it('keeps the game when the dialog is cancelled and brings it back after a new one', async () => {
    await pick('europe');
    await click('Add a route of length 3, 4 points');
    await click('New game');
    await click('Cancel');
    expect(total()).toBe('16');
    await click('New game');
    await pick('usa');
    expect(total()).toBe('0');
    await click('Undo');
    expect(total()).toBe('16');
    await click('Redo');
    expect(total()).toBe('0');
  });

  it('adds tickets as completed again for the next player', async () => {
    await pick('europe');
    const sides = () => page.querySelectorAll<HTMLButtonElement>('app-ticket-side-switch button');
    sides()[1].click();
    await click('Ticket for 5');
    expect(sides()[1].getAttribute('aria-pressed')).toBe('true');
    page.querySelectorAll<HTMLButtonElement>('app-player-picker button')[1].click();
    await fixture.whenStable();
    expect(sides()[0].getAttribute('aria-pressed')).toBe('true');
  });

  it('switches to Czech', async () => {
    await click('Čeština');
    expect(document.title).toBe('Počítadlo Ticket to Ride');
    await click('Přidat trať délky 1, 1 bod');
    expect(page.querySelector('.unit')?.textContent).toBe('bodů');
  });
});
