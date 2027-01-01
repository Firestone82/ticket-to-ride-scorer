import { ChangeDetectionStrategy, Component } from '@angular/core';

/** One train car in the current text colour. */
@Component({
  selector: 'app-wagon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 34 22" aria-hidden="true">
      <path fill="currentColor" d="M4 2h26a3 3 0 0 1 3 3v11H1V5a3 3 0 0 1 3-3z" />
      <path fill="var(--bg)" d="M5 6h6v5H5zM14 6h6v5h-6zM23 6h6v5h-6z" />
      <circle cx="8.5" cy="18" r="3.5" fill="var(--ink)" />
      <circle cx="25.5" cy="18" r="3.5" fill="var(--ink)" />
    </svg>
  `,
  styles: `
    :host,
    svg {
      display: block;
    }
  `,
})
export class Wagon {}
