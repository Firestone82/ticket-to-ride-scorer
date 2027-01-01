import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { formatPoints } from '../../../core/format';
import { GameStore } from '../../../core/game-store';
import { I18n } from '../../../core/i18n';
import { hasEntries, PLAYER_COLORS } from '../../../core/scoring';

/** One button per player colour, showing their total. */
@Component({
  selector: 'app-player-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './player-picker.html',
  styleUrl: './player-picker.scss',
})
export class PlayerPicker {
  protected readonly store = inject(GameStore);
  private readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;

  protected readonly chips = computed(() =>
    PLAYER_COLORS.map((color) => {
      const player = this.store.players()[color];
      const total = this.store.scores()[color].total;
      const score = hasEntries(player) ? formatPoints(total) : '–';
      const spoken = hasEntries(player) ? `${score} ${this.i18n.plural('points', total)}` : this.t().notPlaying;
      return {
        color,
        score,
        label: `${this.t().colors[color]}: ${spoken}`,
        field: `var(--${color})`,
        text: `var(--${color}-on)`,
      };
    }),
  );
}
