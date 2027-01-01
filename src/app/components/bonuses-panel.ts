import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { GameStore } from '../core/game-store';
import { I18n } from '../core/i18n';
import { LONGEST_ROUTE_POINTS, PLAYER_COLORS, POINTS_PER_STATION, TOTAL_STATIONS } from '../core/scoring';

/** Stations kept in reserve and the longest route bonus. */
@Component({
  selector: 'app-bonuses-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bonuses-panel.html',
  styleUrl: './bonuses-panel.css',
})
export class BonusesPanel {
  protected readonly store = inject(GameStore);
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly longestRoutePoints = LONGEST_ROUTE_POINTS;

  protected readonly stations = Array.from({ length: TOTAL_STATIONS + 1 }, (_, count) => ({
    count,
    points: count * POINTS_PER_STATION,
  }));

  protected readonly otherHolders = computed(() =>
    PLAYER_COLORS.filter((color) => color !== this.store.active() && this.store.players()[color].longestRoute)
      .map((color) => this.t().colors[color])
      .join(', '),
  );
}
