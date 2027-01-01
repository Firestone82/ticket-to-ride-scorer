import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { formatPoints } from '../core/format';
import { GameStore } from '../core/game-store';
import { I18n } from '../core/i18n';
import { LONG_TICKET_VALUES, MAX_TICKET_VALUE, REGULAR_TICKET_VALUES } from '../core/scoring';

/** Destination tickets: pick completed or not, then tap the printed values. */
@Component({
  selector: 'app-tickets-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tickets-panel.html',
  styleUrl: './tickets-panel.css',
})
export class TicketsPanel {
  protected readonly store = inject(GameStore);
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly values = [...REGULAR_TICKET_VALUES, ...LONG_TICKET_VALUES];
  protected readonly maxValue = MAX_TICKET_VALUE;
  protected readonly points = formatPoints;

  protected readonly addCompleted = signal(true);

  /** Points and number of tickets on each side, shown on the switch. */
  protected readonly sides = computed(() =>
    [true, false].map((completed) => {
      const tickets = this.store.player().tickets.filter((ticket) => ticket.completed === completed);
      const sum = tickets.reduce((total, ticket) => total + ticket.points, 0);
      return { completed, count: tickets.length, points: formatPoints(completed ? sum : -sum, true) };
    }),
  );

  protected add(points: number): void {
    this.store.addTicket(points, this.addCompleted());
  }

  protected addOther(event: Event, input: HTMLInputElement): void {
    event.preventDefault();
    this.add(input.valueAsNumber);
    input.value = '';
  }
}
