import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { BonusesPanel } from './components/bonuses-panel';
import { ResultsPanel } from './components/results-panel';
import { RoutesPanel } from './components/routes-panel';
import { ScoreHeader } from './components/score-header';
import { TicketsPanel } from './components/tickets-panel';
import { GameStore } from './core/game-store';
import { I18n } from './core/i18n';

const SECTIONS = ['routes', 'tickets', 'bonuses', 'results'] as const;
type Section = (typeof SECTIONS)[number];

const CONFIRM_TIME = 3000;

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BonusesPanel, ResultsPanel, RoutesPanel, ScoreHeader, TicketsPanel],
  templateUrl: './app.html',
  styleUrl: './app.css',
  host: {
    '[style.--field]': 'colors().field',
    '[style.--on]': 'colors().on',
    '[style.--wagon]': 'colors().wagon',
  },
})
export class App {
  protected readonly store = inject(GameStore);
  protected readonly t = inject(I18n).t;
  protected readonly sections = SECTIONS;
  protected readonly section = signal<Section>('routes');

  /** The first tap on New game only asks; the second one within three seconds clears everything. */
  protected readonly confirming = signal(false);
  private confirmTimer?: ReturnType<typeof setTimeout>;

  protected readonly colors = computed(() => {
    const color = this.store.active();
    return { field: `var(--${color})`, on: `var(--${color}-on)`, wagon: `var(--${color}-wagon)` };
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.confirmTimer));
  }

  protected newGame(): void {
    clearTimeout(this.confirmTimer);
    if (this.confirming()) {
      this.confirming.set(false);
      this.store.reset();
      this.section.set('routes');
    } else {
      this.confirming.set(true);
      this.confirmTimer = setTimeout(() => this.confirming.set(false), CONFIRM_TIME);
    }
  }
}
