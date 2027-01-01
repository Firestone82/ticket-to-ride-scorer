import { ChangeDetectionStrategy, Component, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { GameStore } from '../../core/game-store';
import { I18n } from '../../core/i18n';
import { CustomRules, Version, VERSIONS } from '../../core/versions';
import { CustomRulesForm } from './custom-rules-form/custom-rules-form';
import { VersionOption } from './version-option/version-option';

/** Starts a new game: asks which version is played and, for a custom one, for its rules. */
@Component({
  selector: 'app-version-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CustomRulesForm, VersionOption],
  templateUrl: './version-dialog.html',
  styleUrl: './version-dialog.scss',
})
export class VersionDialog {
  readonly started = output();

  protected readonly store = inject(GameStore);
  protected readonly t = inject(I18n).t;
  protected readonly versions = VERSIONS;
  protected readonly selected = signal<Version>(this.store.version());
  protected readonly custom = signal<CustomRules>(this.store.custom());

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  open(): void {
    this.selected.set(this.store.version());
    this.custom.set(this.store.custom());
    this.dialog().nativeElement.showModal();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  protected start(event: Event): void {
    event.preventDefault();
    this.store.start(this.selected(), this.custom());
    this.close();
    this.started.emit();
  }
}
