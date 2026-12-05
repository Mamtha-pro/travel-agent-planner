import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, ViewEncapsulation, input, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ChatMessage as ChatMessageModel } from '../../../core/models/chat.model';
import { Hostess } from '../../../shared/hostess';
import { MarkdownPipe } from '../../../shared/markdown.pipe';

@Component({
  selector: 'app-chat-message',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // None: the markdown output is injected via [innerHTML] and must be styled by these rules
  encapsulation: ViewEncapsulation.None,
  imports: [DatePipe, MatButtonModule, MatIconModule, Hostess, MarkdownPipe],
  templateUrl: './chat-message.html',
  styleUrl: './chat-message.scss',
})
export class ChatMessage {
  readonly message = input.required<ChatMessageModel>();
  readonly appName = input.required<string>();
  readonly retry = output<ChatMessageModel>();

  protected readonly copied = signal(false);

  protected async copy(): Promise<void> {
    await navigator.clipboard.writeText(this.message().text);
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1500);
  }
}
