import { ChangeDetectionStrategy, Component, inject, model } from '@angular/core';
import { I18n } from '../../core/i18n';
import { Section, SECTIONS } from '../../core/sections';

/** Tabs between the sections on small screens. */
@Component({
  selector: 'app-section-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './section-nav.html',
  styleUrl: './section-nav.scss',
})
export class SectionNav {
  readonly current = model.required<Section>();

  protected readonly t = inject(I18n).t;
  protected readonly sections = SECTIONS;
}
