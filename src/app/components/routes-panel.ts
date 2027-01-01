import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { GameStore } from '../core/game-store';
import { I18n } from '../core/i18n';
import { ROUTE_LENGTHS } from '../core/scoring';
import { Wagon } from './wagon';

/** One row per route length: tap it to claim a route, the minus takes one back. */
@Component({
  selector: 'app-routes-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Wagon],
  templateUrl: './routes-panel.html',
  styleUrl: './routes-panel.css',
})
export class RoutesPanel {
  protected readonly store = inject(GameStore);
  protected readonly i18n = inject(I18n);

  protected readonly rows = ROUTE_LENGTHS.map(({ length, points }) => ({
    length,
    points,
    wagons: Array.from({ length }, (_, i) => i),
  }));
}
