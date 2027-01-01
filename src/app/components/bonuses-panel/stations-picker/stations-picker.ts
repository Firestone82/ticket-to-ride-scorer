import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { I18n } from '../../../core/i18n';
import { POINTS_PER_STATION, TOTAL_STATIONS } from '../../../core/scoring';

/** How many stations the player has left. */
@Component({
  selector: 'app-stations-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stations-picker.html',
  styleUrl: './stations-picker.scss',
})
export class StationsPicker {
  readonly count = input.required<number>();
  readonly picked = output<number>();

  protected readonly t = inject(I18n).t;
  protected readonly options = Array.from({ length: TOTAL_STATIONS + 1 }, (_, count) => ({
    count,
    points: count * POINTS_PER_STATION,
  }));
}
