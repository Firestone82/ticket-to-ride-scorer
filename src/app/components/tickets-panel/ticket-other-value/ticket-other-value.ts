import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { I18n } from '../../../core/i18n';
import { MAX_TICKET_VALUE } from '../../../core/scoring';

/** Adds a ticket of a value that has no button, such as one from an expansion. */
@Component({
  selector: 'app-ticket-other-value',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ticket-other-value.html',
  styleUrl: './ticket-other-value.scss',
})
export class TicketOtherValue {
  readonly picked = output<number>();

  protected readonly t = inject(I18n).t;
  protected readonly maxValue = MAX_TICKET_VALUE;

  protected submit(event: Event, input: HTMLInputElement): void {
    event.preventDefault();
    this.picked.emit(input.valueAsNumber);
    input.value = '';
  }
}
