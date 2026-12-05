import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { Hostess } from '../../../shared/hostess';

/** Status lines shown while the agent works, guessed from the prompt's topic. */
export function statusesFor(prompt: string): string[] {
  const p = prompt.toLowerCase();
  const statuses: string[] = [];
  if (/flight|fly|airline|fare/.test(p)) statuses.push('✈️ Searching flights');
  if (/hotel|stay|room|resort|night/.test(p)) statuses.push('🏨 Finding hotels');
  if (/weather|forecast|rain|umbrella|temperature|climate/.test(p)) statuses.push('⛅ Checking the forecast');
  if (/budget|plan|trip|₹|inr|cost/.test(p)) statuses.push('💰 Crunching your budget');
  return statuses.length ? statuses : ['🧭 Thinking'];
}

@Component({
  selector: 'app-typing-indicator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Hostess],
  styles: `
    :host {
      display: flex;
      gap: 14px;
      animation: fade-up 0.35s ease-out both;
    }
    .avatar {
      flex: none;
      width: 36px;
      height: 36px;
      overflow: hidden;
      border-radius: 50%;
      box-shadow: 0 0 0 2px #7dd3fc;
    }
    .bubble {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 16px;
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: 16px;
      background: var(--mat-sys-surface-container-lowest);
      color: var(--mat-sys-on-surface-variant);
      font-size: 14px;
    }
    .dots {
      display: flex;
      gap: 4px;
    }
    .dots i {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #0ea5e9;
      animation: blink 1.4s infinite both;
    }
    .dots i:nth-child(2) {
      animation-delay: 0.2s;
    }
    .dots i:nth-child(3) {
      animation-delay: 0.4s;
    }
    @keyframes blink {
      0%,
      80%,
      100% {
        opacity: 0.25;
      }
      40% {
        opacity: 1;
      }
    }
    @keyframes fade-up {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
    }
  `,
  template: `
    <div class="avatar"><app-hostess /></div>
    <div class="bubble" role="status" aria-live="polite">
      <span>{{ status() }}</span>
      <span class="dots"><i></i><i></i><i></i></span>
    </div>
  `,
})
export class TypingIndicator {
  readonly prompt = input.required<string>();

  private readonly index = signal(0);
  private readonly statuses = computed(() => statusesFor(this.prompt()));
  protected readonly status = computed(() => this.statuses()[this.index() % this.statuses().length]);

  constructor() {
    const timer = setInterval(() => this.index.update((i) => i + 1), 1800);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
