import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { I18n } from './core/i18n';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let page: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    fixture = TestBed.createComponent(App);
    page = fixture.nativeElement as HTMLElement;
    TestBed.inject(I18n).use('en');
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
  const total = () => page.querySelector('.total')?.textContent;

  it('scores a whole game', async () => {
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

  it('asks before clearing the game', async () => {
    await click('Add a route of length 3, 4 points');
    await click('New game');
    expect(total()).toBe('16');
    await click('Clear everything?');
    expect(total()).toBe('12');
    await click('Undo');
    expect(total()).toBe('16');
  });

  it('switches to Czech', async () => {
    await click('Čeština');
    expect(page.querySelector('h1')?.textContent).toBe('Počítadlo Ticket to Ride');
    await click('Přidat trať délky 1, 1 bod');
    expect(page.querySelector('.unit')?.textContent).toBe('bodů');
  });
});
