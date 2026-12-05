import { ChangeDetectionStrategy, Component, ElementRef, effect, input, output, viewChild } from '@angular/core';
import { AppConfig } from '../../../core/models/app-config.model';
import { ChatMessage as ChatMessageModel } from '../../../core/models/chat.model';
import { ChatMessage } from '../chat-message/chat-message';
import { Welcome } from '../welcome/welcome';
import { TypingIndicator } from './typing-indicator';

@Component({
  selector: 'app-message-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChatMessage, TypingIndicator, Welcome],
  styles: `
    :host {
      display: block;
    }
    .scroller {
      height: 100%;
      overflow-y: auto;
    }
    .messages {
      display: flex;
      flex-direction: column;
      gap: 28px;
      max-width: 768px;
      margin: 0 auto;
      padding: 24px 16px;
    }
  `,
  template: `
    <div #scroller class="scroller scroll-thin" aria-live="polite">
      <div class="messages">
        @if (messages().length === 0 && !pendingPrompt()) {
          <app-welcome [config]="config()" (prompt)="prompt.emit($event)" />
        }
        @for (m of messages(); track m.id) {
          <app-chat-message [message]="m" [appName]="config().appName" (retry)="retry.emit($event)" />
        }
        @if (pendingPrompt(); as pending) {
          <app-typing-indicator [prompt]="pending" />
        }
      </div>
    </div>
  `,
})
export class MessageList {
  readonly config = input.required<AppConfig>();
  readonly messages = input.required<ChatMessageModel[]>();
  readonly pendingPrompt = input<string | null>(null);

  readonly prompt = output<string>();
  readonly retry = output<ChatMessageModel>();

  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');

  constructor() {
    effect(() => {
      this.messages();
      this.pendingPrompt();
      setTimeout(() => {
        const el = this.scroller().nativeElement;
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
      });
    });
  }
}
