import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18n } from '../../core/i18n';
import { LanguageSwitch } from './language-switch/language-switch';
import { PlayerPicker } from './player-picker/player-picker';
import { ScoreSummary } from './score-summary/score-summary';
import { WagonBar } from './wagon-bar/wagon-bar';

/** The coloured band at the top: language, players, the score of the one picked and their wagons. */
@Component({
  selector: 'app-score-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LanguageSwitch, PlayerPicker, ScoreSummary, WagonBar],
  templateUrl: './score-header.html',
  styleUrl: './score-header.scss',
})
export class ScoreHeader {
  protected readonly t = inject(I18n).t;
}
