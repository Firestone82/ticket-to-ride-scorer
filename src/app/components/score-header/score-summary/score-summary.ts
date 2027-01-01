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
    return [
      { label: t.routes, value: score.routes },
      { label: t.tickets, value: score.tickets },
      { label: t.stations, value: score.stations },
      { label: t.longestRoute, value: score.longestRoute },
    ];
  });
}
