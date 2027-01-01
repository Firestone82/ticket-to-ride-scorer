import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { GameStore } from '../../core/game-store';
import { ROUTE_LENGTHS } from '../../core/scoring';
import { RouteRow } from './route-row/route-row';

/** One row per route length. */
@Component({
  selector: 'app-routes-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouteRow],
  templateUrl: './routes-panel.html',
  styleUrl: './routes-panel.scss',
})
export class RoutesPanel {
  protected readonly store = inject(GameStore);
  protected readonly routes = ROUTE_LENGTHS;
}
