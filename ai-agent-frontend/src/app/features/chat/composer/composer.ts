import { TextFieldModule } from '@angular/cdk/text-field';
import { ChangeDetectionStrategy, Component, ElementRef, computed, input, output, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AppConfig } from '../../../core/models/app-config.model';
import { QUICK_ACTIONS, QuickActionType } from '../quick-actions';

@Component({
  selector: 'app-composer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TextFieldModule, MatButtonModule, MatIconModule],
  templateUrl: './composer.html',
  styleUrl: './composer.scss',
})
export class Composer {
  readonly busy = input(false);
  readonly config = input.required<AppConfig>();

  readonly send = output<string>();
  readonly quickAction = output<QuickActionType>();

  protected readonly actions = QUICK_ACTIONS;
  protected readonly text = new FormControl('', { nonNullable: true });
  private readonly value = toSignal(this.text.valueChanges, { initialValue: '' });
  protected readonly canSend = computed(() => !this.busy() && !!this.value().trim());
  protected readonly destinationNames = computed(() => this.config().destinations.map((d) => d.name));

  private readonly field = viewChild.required<ElementRef<HTMLTextAreaElement>>('field');

  prefill(text: string, selectStart = text.length, selectEnd = text.length): void {
    this.text.setValue(text);
    const el = this.field().nativeElement;
    el.focus();
    el.setSelectionRange(selectStart, selectEnd);
  }

  clear(): void {
    this.text.setValue('');
    this.field().nativeElement.focus();
  }

  protected submit(): void {
    if (!this.canSend()) {
      return;
    }
    this.send.emit(this.text.value);
    this.text.setValue('');
  }

  protected onEnter(event: Event): void {
    const e = event as KeyboardEvent;
    if (!e.shiftKey && !e.isComposing) {
      e.preventDefault();
      this.submit();
    }
  }
}
