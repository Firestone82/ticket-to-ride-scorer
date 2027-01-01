import { ChangeDetectionStrategy, Component } from '@angular/core';

/** One train car in the current text colour. */
@Component({
  selector: 'app-wagon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './wagon.html',
  styleUrl: './wagon.scss',
})
export class Wagon {}
