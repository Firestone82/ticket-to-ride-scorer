import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { BonusesPanel } from './components/bonuses-panel/bonuses-panel';
import { GameActions } from './components/game-actions/game-actions';
import { ResultsPanel } from './components/results-panel/results-panel';
import { RoutesPanel } from './components/routes-panel/routes-panel';
import { ScoreHeader } from './components/score-header/score-header';
import { SectionNav } from './components/section-nav/section-nav';
import { TicketsPanel } from './components/tickets-panel/tickets-panel';
import { VersionDialog } from './components/version-dialog/version-dialog';
import { GameStore } from './core/game-store';
import { I18n } from './core/i18n';
import { Section, SECTIONS } from './core/sections';

/** The page: lays out the sections and hands the colours of the picked player down to them. */
@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BonusesPanel, GameActions, ResultsPanel, RoutesPanel, ScoreHeader, SectionNav, TicketsPanel, VersionDialog],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  host: {
    '[style.--field]': 'colors().field',
    '[style.--on]': 'colors().on',
    '[style.--wagon]': 'colors().wagon',
  },
})
export class App {
  private readonly store = inject(GameStore);
  protected readonly t = inject(I18n).t;
  protected readonly sections = SECTIONS;
  protected readonly section = signal<Section>('routes');
  private readonly versionDialog = viewChild.required(VersionDialog);
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  protected readonly colors = computed(() => {
    const color = this.store.active();
    return { field: `var(--${color})`, on: `var(--${color}-on)`, wagon: `var(--${color}-wagon)` };
  });

  constructor() {
    // A new section or game starts at its top.
    effect(() => {
      this.section();
      this.store.turn();
      this.main().nativeElement.scrollTop = 0;
    });
    afterNextRender(() => {
      if (this.store.isFirstVisit) this.versionDialog().open();
    });
  }
}
