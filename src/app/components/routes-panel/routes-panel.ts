import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { GameStore } from '../../core/game-store';
import { ROUTE_POINTS } from '../../core/scoring';
import { RouteRow } from './route-row/route-row';

/** One row per route length on the map. */
@Component({
  selector: 'app-routes-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouteRow],
  templateUrl: './routes-panel.html',
  styleUrl: './routes-panel.scss',
})
export class RoutesPanel {
  protected readonly store = inject(GameStore);
  protected readonly routes = computed(() =>
    this.store.rules().lengths.map((length) => ({ length, points: ROUTE_POINTS[length - 1] })),
  );
}
