import { Component, input, model, signal } from '@angular/core';
import { Icon } from '../../uix/icon/icon';
import { Input } from '../input/input';

@Component({
  selector: 'app-password-input',
  imports: [Icon, Input],
  templateUrl: './password-input.html',
  styleUrl: './password-input.css',
})
export class PasswordInput {
  readonly inputId = input<string | undefined>(undefined);
  readonly placeholder = input('');
  readonly required = input(false);
  readonly hasError = input(false);
  readonly value = model('');

  protected readonly visible = signal(false);

  protected toggleVisible(): void {
    this.visible.update((v) => !v);
  }
}
