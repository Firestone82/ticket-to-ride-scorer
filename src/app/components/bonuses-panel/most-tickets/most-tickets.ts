import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { GameStore } from '../../../core/game-store';
import { I18n } from '../../../core/i18n';
import { completedTickets, mostTicketsHolders } from '../../../core/scoring';

/** The bonus for the most completed tickets: nothing to set, it follows the tickets of all players. */
@Component({
  selector: 'app-most-tickets',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './most-tickets.html',
  styleUrl: './most-tickets.scss',
})
export class MostTickets {
  protected readonly store = inject(GameStore);
  private readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;

  protected readonly holders = computed(() => {
    const players = this.store.players();
    const names = mostTicketsHolders(players).map(
      (color) => `${this.t().colors[color]} (${completedTickets(players[color])})`,
    );
    return names.length
      ? this.i18n.format('mostTicketsHolders', { players: names.join(', ') })
      : this.t().mostTicketsNobody;
  });
}
