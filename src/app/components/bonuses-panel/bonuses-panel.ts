import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { GameStore } from '../../core/game-store';
import { ExtraPoints } from './extra-points/extra-points';
import { LongestRouteSwitch } from './longest-route-switch/longest-route-switch';
import { MostTickets } from './most-tickets/most-tickets';
import { StationsPicker } from './stations-picker/stations-picker';

/** The bonuses the version has besides routes and tickets. */
@Component({
  selector: 'app-bonuses-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ExtraPoints, LongestRouteSwitch, MostTickets, StationsPicker],
  templateUrl: './bonuses-panel.html',
  styleUrl: './bonuses-panel.scss',
})
export class BonusesPanel {
  protected readonly store = inject(GameStore);
}
