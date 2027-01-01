import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { I18n } from '../../../core/i18n';
import { LONG_TICKET_VALUES, REGULAR_TICKET_VALUES } from '../../../core/scoring';

/** The ticket values of the base game, long routes in the inverse colours. */
@Component({
  selector: 'app-ticket-values',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ticket-values.html',
  styleUrl: './ticket-values.scss',
})
export class TicketValues {
  readonly picked = output<number>();

  protected readonly i18n = inject(I18n);
  protected readonly values = [
    ...REGULAR_TICKET_VALUES.map((points) => ({ points, long: false })),
    ...LONG_TICKET_VALUES.map((points) => ({ points, long: true })),
  ];
}
