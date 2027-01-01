import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { formatPoints } from '../../../core/format';
import { GameStore } from '../../../core/game-store';
import { I18n } from '../../../core/i18n';

/** The total of the picked player and where it came from. */
@Component({
  selector: 'app-score-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './score-summary.html',
  styleUrl: './score-summary.scss',
})
export class ScoreSummary {
  protected readonly store = inject(GameStore);
  protected readonly i18n = inject(I18n);
  protected readonly points = formatPoints;

  protected readonly breakdown = computed(() => {
    const score = this.store.score();
    const t = this.i18n.t();
    const rules = this.store.rules();
    return [
      { label: t.routes, value: score.routes, shown: true },
      { label: t.tickets, value: score.tickets, shown: true },
      { label: t.stations, value: score.stations, shown: rules.stations > 0 },
      { label: t.longestRoute, value: score.longestRoute, shown: rules.longestRoute > 0 },
      { label: t.mostTickets, value: score.mostTickets, shown: rules.mostTickets > 0 },
      { label: t.extraPoints, value: score.extraPoints, shown: rules.extraPoints },
    ].filter((part) => part.shown);
  });
}
