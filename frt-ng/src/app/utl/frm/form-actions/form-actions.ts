import { Component, input, output } from '@angular/core';
import { Button } from '../button/button';

@Component({
  selector: 'app-form-actions',
  imports: [Button],
  host: { class: 'block' },
  templateUrl: './form-actions.html',
})
export class FormActions {
  readonly cancelLabel = input.required<string>();
  readonly submitLabel = input.required<string>();
  readonly submitting = input(false);
  readonly cancelled = output<void>();
}
