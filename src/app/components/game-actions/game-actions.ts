import { ChangeDetectionStrategy, Component, DestroyRef, inject, output, signal } from '@angular/core';
import { GameStore } from '../../core/game-store';
import { I18n } from '../../core/i18n';

const CONFIRM_TIME = 3000;

/** Undo and New game. */
@Component({
  selector: 'app-game-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './game-actions.html',
  styleUrl: './game-actions.scss',
})
export class GameActions {
  readonly cleared = output();

  protected readonly store = inject(GameStore);
  protected readonly t = inject(I18n).t;

  /** The first tap on New game only asks; the second one within three seconds clears everything. */
  protected readonly confirming = signal(false);
  private confirmTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.confirmTimer));
  }

  protected newGame(): void {
    clearTimeout(this.confirmTimer);
    if (this.confirming()) {
      this.confirming.set(false);
      this.store.reset();
      this.cleared.emit();
    } else {
      this.confirming.set(true);
      this.confirmTimer = setTimeout(() => this.confirming.set(false), CONFIRM_TIME);
    }
  }
}
