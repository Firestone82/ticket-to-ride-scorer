import { ChangeDetectionStrategy, Component, inject, linkedSignal } from '@angular/core';
import { GameStore } from '../../core/game-store';
import { I18n } from '../../core/i18n';
import { TicketList } from './ticket-list/ticket-list';
import { TicketOtherValue } from './ticket-other-value/ticket-other-value';
import { TicketSideSwitch } from './ticket-side-switch/ticket-side-switch';
import { TicketValues } from './ticket-values/ticket-values';

/** Destination tickets: pick completed or not, then tap the printed values. */
@Component({
  selector: 'app-tickets-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TicketList, TicketOtherValue, TicketSideSwitch, TicketValues],
  templateUrl: './tickets-panel.html',
  styleUrl: './tickets-panel.scss',
})
export class TicketsPanel {
  protected readonly store = inject(GameStore);
  protected readonly t = inject(I18n).t;

  /** Which side newly added tickets go to; back to completed for the next player. */
  protected readonly addCompleted = linkedSignal({ source: this.store.turn, computation: () => true });

  protected add(points: number): void {
    this.store.addTicket(points, this.addCompleted());
  }
}
