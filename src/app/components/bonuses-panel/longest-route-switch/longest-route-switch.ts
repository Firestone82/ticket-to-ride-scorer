import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { GameStore } from '../../../core/game-store';
import { I18n } from '../../../core/i18n';
import { LONGEST_ROUTE_POINTS, PLAYER_COLORS } from '../../../core/scoring';

/** The longest route bonus; names the other players who have it too. */
@Component({
  selector: 'app-longest-route-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './longest-route-switch.html',
  styleUrl: './longest-route-switch.scss',
})
export class LongestRouteSwitch {
  protected readonly store = inject(GameStore);
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly bonus = LONGEST_ROUTE_POINTS;

  protected readonly otherHolders = computed(() =>
    PLAYER_COLORS.filter((color) => color !== this.store.active() && this.store.players()[color].longestRoute)
      .map((color) => this.t().colors[color])
      .join(', '),
  );
}
