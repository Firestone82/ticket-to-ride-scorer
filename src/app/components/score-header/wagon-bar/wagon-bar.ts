import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { GameStore } from '../../../core/game-store';
import { I18n } from '../../../core/i18n';
import { TOTAL_WAGONS } from '../../../core/scoring';

/** The 45 wagons of the picked player, used and left. */
@Component({
  selector: 'app-wagon-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './wagon-bar.html',
  styleUrl: './wagon-bar.scss',
})
export class WagonBar {
  protected readonly store = inject(GameStore);
  protected readonly i18n = inject(I18n);

  /** One entry per wagon: whether it is already on the board. */
  protected readonly wagons = computed(() =>
    Array.from({ length: TOTAL_WAGONS }, (_, i) => i < TOTAL_WAGONS - this.store.wagonsLeft()),
  );
}
