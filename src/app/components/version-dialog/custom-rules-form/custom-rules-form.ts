import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, model } from '@angular/core';
import { I18n } from '../../../core/i18n';
import { CUSTOM_LIMITS, CustomRules } from '../../../core/versions';

/** The trains, stations and bonuses of a version the app does not know. */
@Component({
  selector: 'app-custom-rules-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './custom-rules-form.html',
  styleUrl: './custom-rules-form.scss',
})
export class CustomRulesForm {
  readonly rules = model.required<CustomRules>();

  protected readonly t = inject(I18n).t;
  protected readonly fields = (Object.keys(CUSTOM_LIMITS) as (keyof CustomRules)[]).map((key) => ({
    key,
    ...CUSTOM_LIMITS[key],
  }));

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // It opens below the versions, which may fill the whole dialog on a small phone.
    afterNextRender(() => host.scrollIntoView({ block: 'nearest' }));
  }

  /** Values out of range stay in the field, where the browser points them out when the form is sent. */
  protected change(key: keyof CustomRules, value: number): void {
    this.rules.update((rules) => ({ ...rules, [key]: value }));
  }
}
