import { Component, computed, inject, input, output } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { ApiError } from '../../../cor/ser/models';
import { AppIcon } from './icon';

@Component({
  selector: 'app-error-alert',
  imports: [AppIcon],
  template: `
    @if (messages().length > 0) {
      <div
        role="alert"
        [class]="'flex items-start gap-2 rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger ' + extraClass()"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          class="mt-0.5 h-[15px] w-[15px] shrink-0"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" x2="12" y1="8" y2="12" />
          <line x1="12" x2="12.01" y1="16" y2="16" />
        </svg>
        <div class="min-w-0 flex-1">
          @if (messages().length === 1) {
            <p class="leading-relaxed">{{ messages()[0] }}</p>
          } @else {
            <ul class="list-disc space-y-0.5 pl-4">
              @for (msg of messages(); track $index) {
                <li>{{ msg }}</li>
              }
            </ul>
          }
        </div>
        @if (dismissible()) {
          <button
            type="button"
            (click)="dismiss.emit()"
            [attr.aria-label]="i18n.t('common.close')"
            class="cursor-pointer rounded p-0.5 text-danger/80 hover:bg-danger/15 hover:text-danger focus-visible:outline-2 focus-visible:outline-ring"
          >
            <app-icon name="x" [size]="13" />
          </button>
        }
      </div>
    }
  `,
})
export class ErrorAlert {
  readonly i18n = inject(I18nService);
  readonly error = input<ApiError | string | string[] | null | undefined>(null);
  readonly dismissible = input(false);
  readonly extraClass = input('');
  readonly dismiss = output<void>();

  protected readonly messages = computed<string[]>(() => {
    const err = this.error();
    if (!err) return [];
    if (Array.isArray(err)) return err;
    if (typeof err === 'string') return err ? [err] : [];
    if (err.messages && err.messages.length > 0) return err.messages;
    return err.message ? [err.message] : [];
  });
}
