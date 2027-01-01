import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { GameStore } from '../../../core/game-store';
import { I18n } from '../../../core/i18n';

/** The wagons of the picked player, used and left. */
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
    Array.from(
      { length: this.store.rules().wagons },
      (_, i) => i < this.store.rules().wagons - this.store.wagonsLeft(),
    ),
  );
}
