import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18n, LANGUAGES } from '../../../core/i18n';

/** Switches the page between English and Czech. */
@Component({
  selector: 'app-language-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './language-switch.html',
  styleUrl: './language-switch.scss',
})
export class LanguageSwitch {
  protected readonly i18n = inject(I18n);
  protected readonly languages = LANGUAGES;
}
