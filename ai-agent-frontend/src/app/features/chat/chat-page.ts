import { BreakpointObserver } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { ChatStore } from '../../core/services/chat-store';
import { ConfigService } from '../../core/services/config.service';
import { ThemeService } from '../../core/services/theme.service';
import { BudgetPlanner } from './budget-planner/budget-planner';
import { Composer } from './composer/composer';
import { MessageList } from './message-list/message-list';
import { QuickActionType } from './quick-actions';
import { Sidebar } from './sidebar/sidebar';

@Component({
  selector: 'app-chat-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    MatSidenavModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    Sidebar,
    MessageList,
    Composer,
    BudgetPlanner,
  ],
  templateUrl: './chat-page.html',
  styleUrl: './chat-page.scss',
})
export class ChatPage {
  protected readonly store = inject(ChatStore);
  protected readonly theme = inject(ThemeService);
  private readonly configService = inject(ConfigService);
  protected readonly config = computed(() => this.configService.config()!);

  private readonly breakpoints = inject(BreakpointObserver);
  protected readonly isDesktop = toSignal(this.breakpoints.observe('(min-width: 1024px)'), {
    initialValue: { matches: true, breakpoints: {} },
  });
  protected readonly isWide = toSignal(this.breakpoints.observe('(min-width: 1280px)'), {
    initialValue: { matches: true, breakpoints: {} },
  });

  protected readonly menuOpen = signal(false);
  protected readonly plannerOpen = signal(false);
  private readonly composer = viewChild.required(Composer);

  protected quickAction(type: QuickActionType): void {
    this.closeDrawers();
    if (type === 'budget') {
      this.plannerOpen.set(true);
      return;
    }
    const { origin, travelDate, destinations } = this.config();
    const dest = destinations[0]?.name ?? 'Goa';
    const text = {
      flight: `Find flights from ${origin} to ${dest} on ${travelDate}`,
      hotel: `Find hotels in ${dest} under ₹3,000 per night`,
      weather: `What's the weather forecast for ${dest} on ${travelDate}?`,
    }[type];
    const at = text.indexOf(dest);
    // Pre-select the destination so it can be overtyped
    this.composer().prefill(text, at, at + dest.length);
  }

  protected sendPrompt(text: string): void {
    this.closeDrawers();
    this.store.send(text);
  }

  protected newTrip(): void {
    this.store.newTrip();
    this.closeDrawers();
    this.composer().clear();
  }

  protected closeDrawers(): void {
    this.menuOpen.set(false);
    this.plannerOpen.set(false);
  }
}
