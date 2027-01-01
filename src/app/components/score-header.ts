import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { formatPoints } from '../core/format';
import { GameStore } from '../core/game-store';
import { I18n, LANGUAGES } from '../core/i18n';
import { hasEntries, PLAYER_COLORS, PlayerColor, scoreOf, TOTAL_WAGONS } from '../core/scoring';

/** The coloured band at the top: language, players, the score of the one picked and their wagons. */
@Component({
  selector: 'app-score-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './score-header.html',
  styleUrl: './score-header.css',
})
export class ScoreHeader {
  protected readonly store = inject(GameStore);
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly languages = LANGUAGES;
  protected readonly points = formatPoints;

  protected readonly chips = computed(() =>
    PLAYER_COLORS.map((color) => {
      const player = this.store.players()[color];
      const total = scoreOf(player).total;
      const score = hasEntries(player) ? formatPoints(total) : '–';
      const spoken = hasEntries(player) ? `${score} ${this.i18n.plural('points', total)}` : this.t().notPlaying;
      return { color, score, label: `${this.t().colors[color]}: ${spoken}` };
    }),
  );

  protected readonly breakdown = computed(() => {
    const score = this.store.score();
    return [
      { label: this.t().routes, value: score.routes },
      { label: this.t().tickets, value: score.tickets },
      { label: this.t().stations, value: score.stations },
      { label: this.t().longestRoute, value: score.longestRoute },
    ];
  });

  protected readonly wagons = computed(() =>
    Array.from({ length: TOTAL_WAGONS }, (_, i) => i < TOTAL_WAGONS - this.store.wagonsLeft()),
  );

  protected field(color: PlayerColor): string {
    return `var(--${color})`;
  }
}
