import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { GameStore } from '../../../core/game-store';
import { I18n } from '../../../core/i18n';

/** The ticket values of the version, long routes in the inverse colours. */
@Component({
  selector: 'app-ticket-values',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ticket-values.html',
  styleUrl: './ticket-values.scss',
})
export class TicketValues {
  readonly picked = output<number>();

  protected readonly i18n = inject(I18n);
  private readonly rules = inject(GameStore).rules;
  protected readonly values = computed(() => [
    ...this.rules().ticketValues.map((points) => ({ points, long: false })),
    ...this.rules().longTicketValues.map((points) => ({ points, long: true })),
  ]);
}
