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
  protected readonly t = inject(I18n).t;
  protected readonly standings = inject(GameStore).standings;
  protected readonly best = computed(() => Math.max(1, ...this.standings().map((s) => s.score.total)));
}
