import { Component, inject, input, output } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { AppButton } from './button';

@Component({
  selector: 'app-form-actions',
  imports: [AppButton],
  template: `
    <div class="mt-2.5 flex items-center justify-end gap-2 border-t border-border pt-2.5">
      <app-button type="submit" [isLoading]="isSubmitting()" [disabled]="disabled()">
        {{ submitLabel() ?? i18n.t('common.accept') }}
      </app-button>
      <app-button variant="danger" [disabled]="isSubmitting()" (clicked)="cancelled.emit()">
        {{ cancelLabel() ?? i18n.t('common.cancel') }}
      </app-button>
    </div>
  `,
})
export class FormActions {
  readonly i18n = inject(I18nService);
  readonly submitLabel = input<string | undefined>(undefined);
  readonly cancelLabel = input<string | undefined>(undefined);
  readonly isSubmitting = input(false);
  readonly disabled = input(false);
  readonly cancelled = output<void>();
}
