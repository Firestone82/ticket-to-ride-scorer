import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { I18n } from '../../../core/i18n';
import { MAX_EXTRA_POINTS } from '../../../core/scoring';

/** Points from rules the app does not cover, typed in by hand. */
@Component({
  selector: 'app-extra-points',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './extra-points.html',
  styleUrl: './extra-points.scss',
})
export class ExtraPoints {
  readonly points = input.required<number>();
  readonly changed = output<number>();

  protected readonly t = inject(I18n).t;
  protected readonly limit = MAX_EXTRA_POINTS;

  protected change(field: HTMLInputElement): void {
    const typed = field.valueAsNumber || 0;
    const points = Math.trunc(Math.max(-this.limit, Math.min(this.limit, typed)));
    field.valueAsNumber = points;
    this.changed.emit(points);
  }
}
