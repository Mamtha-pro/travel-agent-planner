import { Injectable, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { ChatMessage } from '../models/chat.model';
import { ChatApiService } from './chat-api.service';

/**
 * Chat state lives in a root service so the conversation survives route changes
 * (e.g. opening the booking page and coming back).
 */
@Injectable({ providedIn: 'root' })
export class ChatStore {
  private readonly api = inject(ChatApiService);
  private nextId = 1;
  private inflight?: Subscription;

  readonly messages = signal<ChatMessage[]>([]);
  readonly busy = signal(false);
  /** Prompt of the request currently in flight; drives the typing indicator. */
  readonly pendingPrompt = signal<string | null>(null);
  readonly conversationId = signal(crypto.randomUUID());

  send(raw: string, echo = true): void {
    const text = raw.trim();
    if (!text || this.busy()) {
      return;
    }
    this.busy.set(true);
    this.pendingPrompt.set(text);
    if (echo) {
      this.push({ role: 'user', text });
    }
    this.inflight = this.api.send(text, this.conversationId()).subscribe({
      next: ({ reply }) => {
        this.finish();
        this.push({ role: 'agent', text: reply?.trim() || "I couldn't find anything for that — try rephrasing?" });
      },
      error: (err: Error) => {
        this.finish();
        this.push({
          role: 'agent',
          text: err.message || 'Network error — is the server running?',
          error: true,
          retryPrompt: text,
        });
      },
    });
  }

  retry(message: ChatMessage): void {
    if (!message.retryPrompt) {
      return;
    }
    this.messages.update((list) => list.filter((m) => m.id !== message.id));
    this.send(message.retryPrompt, false);
  }

  addAgentMessage(text: string): void {
    this.push({ role: 'agent', text });
  }

  newTrip(): void {
    this.inflight?.unsubscribe();
    this.finish();
    this.messages.set([]);
    this.conversationId.set(crypto.randomUUID());
  }

  private finish(): void {
    this.inflight = undefined;
    this.busy.set(false);
    this.pendingPrompt.set(null);
  }

  private push(partial: Pick<ChatMessage, 'role' | 'text'> & Partial<ChatMessage>): void {
    const message: ChatMessage = { id: this.nextId++, time: new Date(), ...partial };
    this.messages.update((list) => [...list, message]);
  }
}
