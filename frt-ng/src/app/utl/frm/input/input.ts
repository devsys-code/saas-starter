import { Component, input, model } from '@angular/core';

@Component({
  selector: 'app-input',
  host: { class: 'contents' },
  templateUrl: './input.html',
})
export class Input {
  readonly inputId = input<string | undefined>(undefined);
  readonly type = input('text');
  readonly placeholder = input('');
  readonly maxLength = input<number | null>(null);
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly required = input(false);
  readonly hasError = input(false);
  readonly extraClass = input('');
  readonly value = model('');

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }
}
