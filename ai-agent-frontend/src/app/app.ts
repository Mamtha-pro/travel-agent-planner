import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterOutlet } from '@angular/router';
import { ConfigService } from './core/services/config.service';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  styleUrl: './app.scss',
  template: `
    @if (configService.config()) {
      <router-outlet />
    } @else if (configService.error(); as error) {
      <main class="boot">
        <mat-icon class="boot-icon">cloud_off</mat-icon>
        <h1>Can't reach the travel agent</h1>
        <p>{{ error }}</p>
        <button mat-flat-button (click)="configService.load()">Try again</button>
      </main>
    } @else {
      <main class="boot"><mat-spinner diameter="40" /></main>
    }
  `,
})
export class App {
  protected readonly configService = inject(ConfigService);

  constructor() {
    inject(ThemeService); // applies the saved / system theme before first paint
    inject(MatIconRegistry).setDefaultFontSetClass('material-symbols-outlined');
    this.configService.load();
  }
}
