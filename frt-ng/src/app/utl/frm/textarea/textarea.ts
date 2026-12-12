import { Component, input, model } from '@angular/core';

@Component({
  selector: 'app-textarea',
  host: { class: 'contents' },
  templateUrl: './textarea.html',
})
export class Textarea {
  readonly inputId = input<string | undefined>(undefined);
  readonly rows = input(3);
  readonly maxLength = input<number | null>(null);
  readonly hasError = input(false);
  readonly value = model('');

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLTextAreaElement).value);
  }
}
