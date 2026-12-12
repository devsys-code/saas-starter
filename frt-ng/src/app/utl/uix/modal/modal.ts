import { Component, inject, input, output } from '@angular/core';
import { I18n } from '../../../cor/i18n';
import { IconButton } from '../icon-button/icon-button';

@Component({
  selector: 'app-modal',
  imports: [IconButton],
  host: {
    '(window:keydown.escape)': 'onEscape()',
  },
  templateUrl: './modal.html',
})
export class Modal {
  protected readonly i18n = inject(I18n);
  readonly open = input(false);
  readonly title = input.required<string>();
  readonly subtitle = input<string | undefined>(undefined);
  readonly maxWidthClass = input('max-w-lg');
  readonly closed = output<void>();

  protected onEscape(): void {
    if (this.open()) this.closed.emit();
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closed.emit();
    }
  }
}
