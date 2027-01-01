import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { formatPoints } from '../../../core/format';
import { I18n } from '../../../core/i18n';
import { Standing } from '../../../core/scoring';

/** A player's place, total and where the points came from. */
@Component({
  selector: 'app-result-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './result-row.html',
  styleUrl: './result-row.scss',
})
export class ResultRow {
  readonly standing = input.required<Standing>();
  /** The highest total in the game, which fills the whole bar. */
  readonly best = input.required<number>();

  protected readonly t = inject(I18n).t;
  protected readonly points = formatPoints;
  /** Only the bonuses the player has. */
  protected readonly bonuses = computed(() => {
    const score = this.standing().score;
    const t = this.t();
    return [
      { label: t.stations, value: score.stations },
      { label: t.longestRoute, value: score.longestRoute },
      { label: t.mostTickets, value: score.mostTickets },
      { label: t.extraPoints, value: score.extraPoints },
    ].filter((bonus) => bonus.value !== 0);
  });

  protected readonly width = computed(() => Math.max(0, (this.standing().score.total / this.best()) * 100));
  protected readonly barColor = computed(() => `var(--${this.standing().color}-wagon)`);
}
