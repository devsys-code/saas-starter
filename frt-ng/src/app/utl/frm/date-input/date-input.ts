import { Component, input, model, output } from '@angular/core';
import { Icon } from '../../uix/icon/icon';

@Component({
  selector: 'app-date-input',
  imports: [Icon],
  host: { class: 'contents' },
  templateUrl: './date-input.html',
})
export class DateInput {
  readonly inputId = input<string | undefined>(undefined);
  readonly hasError = input(false);
  readonly disabled = input(false);
  readonly value = model('');
  readonly cleared = output<void>();

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }

  protected onClear(): void {
    this.value.set('');
    this.cleared.emit();
  }
}
