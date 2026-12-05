import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AppConfig } from '../../../core/models/app-config.model';
import { ThemeService } from '../../../core/services/theme.service';
import { QUICK_ACTIONS, QuickActionType } from '../quick-actions';

@Component({
  selector: 'app-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  readonly config = input.required<AppConfig>();

  readonly quickAction = output<QuickActionType>();
  readonly prompt = output<string>();
  readonly newTrip = output<void>();
  readonly closeMenu = output<void>();

  protected readonly theme = inject(ThemeService);
  protected readonly actions = QUICK_ACTIONS;
}
