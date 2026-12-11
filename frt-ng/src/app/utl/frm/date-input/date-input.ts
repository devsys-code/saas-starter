import { Component, input, model } from '@angular/core';
import { Icon } from '../../uix/icon/icon';

@Component({
  selector: 'app-date-input',
  imports: [Icon],
  templateUrl: './date-input.html',
  styleUrl: './date-input.css',
})
export class DateInput {
  readonly inputId = input<string | undefined>(undefined);
  readonly hasError = input(false);
  readonly disabled = input(false);
  readonly value = model('');

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }
}
