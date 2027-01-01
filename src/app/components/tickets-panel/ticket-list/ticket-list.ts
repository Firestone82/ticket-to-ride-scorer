import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { formatPoints } from '../../../core/format';
import { I18n } from '../../../core/i18n';
import { Ticket } from '../../../core/scoring';

/** The tickets entered so far: tap one to switch its side, the cross removes it. */
@Component({
  selector: 'app-ticket-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ticket-list.html',
  styleUrl: './ticket-list.scss',
})
export class TicketList {
  readonly tickets = input.required<readonly Ticket[]>();
  /** Both give the position of the ticket in the list. */
  readonly toggled = output<number>();
  readonly removed = output<number>();

  protected readonly i18n = inject(I18n);
  protected readonly points = formatPoints;
}
