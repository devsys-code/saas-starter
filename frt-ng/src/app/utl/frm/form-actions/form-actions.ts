import { Component, input, output } from '@angular/core';
import { Button } from '../button/button';

@Component({
  selector: 'app-form-actions',
  imports: [Button],
  templateUrl: './form-actions.html',
  styleUrl: './form-actions.css',
})
export class FormActions {
  readonly cancelLabel = input.required<string>();
  readonly submitLabel = input.required<string>();
  readonly submitting = input(false);
  readonly cancelled = output<void>();
}
