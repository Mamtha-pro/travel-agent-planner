import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AppConfig } from '../../../core/models/app-config.model';
import { Hostess } from '../../../shared/hostess';

@Component({
  selector: 'app-welcome',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Hostess],
  templateUrl: './welcome.html',
  styleUrl: './welcome.scss',
})
export class Welcome {
  readonly config = input.required<AppConfig>();
  readonly prompt = output<string>();

  protected planTrip(destination: string): void {
    const { origin, travelDate } = this.config();
    this.prompt.emit(
      `Plan a quick trip from ${origin} to ${destination} on ${travelDate}: show the available flights, hotels in ${destination} and the weather forecast.`,
    );
  }
}
