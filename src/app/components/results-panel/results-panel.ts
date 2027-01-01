import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { GameStore } from '../../core/game-store';
import { I18n } from '../../core/i18n';
import { ResultRow } from './result-row/result-row';

/** Ranking of everyone who has something entered. */
@Component({
  selector: 'app-results-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ResultRow],
  templateUrl: './results-panel.html',
  styleUrl: './results-panel.scss',
})
export class ResultsPanel {
  private readonly store = inject(GameStore);
  private readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly standings = this.store.standings;
  protected readonly best = computed(() => Math.max(1, ...this.standings().map((s) => s.score.total)));

  /** The tie-breaks in their order, without those the version does not have. */
  protected readonly tieHint = computed(() => {
    const { tieTickets, tieStations, tieLongestRoute } = this.t();
    const rules = this.store.rules();
    const order = [tieTickets, rules.stations && tieStations, rules.longestRoute && tieLongestRoute];
    return this.i18n.format('ties', { rules: order.filter(Boolean).join(', ') });
  });
}
