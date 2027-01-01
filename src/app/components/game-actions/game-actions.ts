import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { GameStore } from '../../core/game-store';
import { I18n } from '../../core/i18n';

/** Undo, Redo and New game. */
@Component({
  selector: 'app-game-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './game-actions.html',
  styleUrl: './game-actions.scss',
})
export class GameActions {
  readonly newGame = output();

  protected readonly store = inject(GameStore);
  protected readonly t = inject(I18n).t;
}
