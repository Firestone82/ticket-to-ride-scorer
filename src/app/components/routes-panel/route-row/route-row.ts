import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { I18n } from '../../../core/i18n';
import { RouteLength } from '../../../core/scoring';
import { Wagon } from './wagon/wagon';

/** A route length drawn as wagons: tap it to claim a route, the minus takes one back. */
@Component({
  selector: 'app-route-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Wagon],
  templateUrl: './route-row.html',
  styleUrl: './route-row.scss',
})
export class RouteRow {
  readonly route = input.required<RouteLength>();
  readonly count = input.required<number>();
  /** Not enough wagons left for another route of this length. */
  readonly disabled = input(false);
  readonly add = output();
  readonly remove = output();

  protected readonly i18n = inject(I18n);
  protected readonly wagons = computed(() => Array.from({ length: this.route().length }, (_, i) => i));
  protected readonly unit = computed(() => this.i18n.plural('points', this.route().points));
  protected readonly addLabel = computed(
    () => `${this.i18n.format('addRoute', { n: this.route().length })}, ${this.route().points} ${this.unit()}`,
  );
}
