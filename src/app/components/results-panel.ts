import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { formatPoints } from '../core/format';
import { GameStore } from '../core/game-store';
import { I18n } from '../core/i18n';

/** Ranking of everyone who has something entered, with where their points came from. */
@Component({
  selector: 'app-results-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './results-panel.html',
  styleUrl: './results-panel.css',
})
export class ResultsPanel {
  protected readonly store = inject(GameStore);
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly points = formatPoints;

  protected readonly rows = computed(() => {
    const standings = this.store.standings();
    const best = Math.max(1, ...standings.map((s) => s.score.total));
    return standings.map((s) => ({ ...s, width: Math.max(0, (s.score.total / best) * 100) }));
  });
}
