import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { GameStore } from '../../core/game-store';
import { LongestRouteSwitch } from './longest-route-switch/longest-route-switch';
import { StationsPicker } from './stations-picker/stations-picker';

/** Stations kept in reserve and the longest route bonus. */
@Component({
  selector: 'app-bonuses-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LongestRouteSwitch, StationsPicker],
  templateUrl: './bonuses-panel.html',
  styleUrl: './bonuses-panel.scss',
})
export class BonusesPanel {
  protected readonly store = inject(GameStore);
}
