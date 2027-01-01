import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { formatPoints } from '../../../core/format';
import { I18n } from '../../../core/i18n';
import { Ticket } from '../../../core/scoring';

/** Chooses whether new tickets count as completed, with the sum of each side. */
@Component({
  selector: 'app-ticket-side-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ticket-side-switch.html',
  styleUrl: './ticket-side-switch.scss',
})
export class TicketSideSwitch {
  readonly tickets = input.required<readonly Ticket[]>();
  readonly completed = model.required<boolean>();

  protected readonly t = inject(I18n).t;

  /** Number of tickets and their points on each side. */
  protected readonly sides = computed(() =>
    [true, false].map((completed) => {
      const tickets = this.tickets().filter((ticket) => ticket.completed === completed);
      const sum = tickets.reduce((total, ticket) => total + ticket.points, 0);
      return { completed, count: tickets.length, points: formatPoints(completed ? sum : -sum, true) };
    }),
  );
}
