import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { I18n } from '../../../core/i18n';
import { DEFAULT_CUSTOM_RULES, rulesOf, Version } from '../../../core/versions';

/** One version to pick, with what sets it apart. */
@Component({
  selector: 'app-version-option',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './version-option.html',
  styleUrl: './version-option.scss',
})
export class VersionOption {
  readonly version = input.required<Version>();
  readonly selected = input.required<boolean>();
  readonly picked = output();

  private readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;

  protected readonly info = computed(() => {
    if (this.version() === 'custom') return this.t().infoCustom;
    const rules = rulesOf(this.version(), DEFAULT_CUSTOM_RULES);
    return [
      this.i18n.plural('trains', rules.wagons),
      rules.stations && this.i18n.plural('infoStations', rules.stations),
      rules.longestRoute && this.i18n.format('infoLongestRoute', { n: rules.longestRoute }),
      rules.mostTickets && this.i18n.format('infoMostTickets', { n: rules.mostTickets }),
    ]
      .filter(Boolean)
      .join(', ');
  });
}
