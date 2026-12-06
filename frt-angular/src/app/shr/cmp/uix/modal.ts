import { Component, ElementRef, effect, inject, input, output, viewChild } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { ApiError } from '../../../cor/ser/models';
import { ErrorAlert } from './alert';
import { IconButton } from './icon-button';

let nextModalId = 0;

@Component({
  selector: 'app-form-modal',
  imports: [IconButton, ErrorAlert],
  template: `
    @if (isOpen()) {
      <dialog
        #dialogEl
        [attr.aria-labelledby]="titleId"
        (cancel)="onCancel($event)"
        [class]="
          'm-auto flex max-h-[90dvh] w-[calc(100%-1rem)] sm:w-[calc(100%-2rem)] ' +
          maxWidthClass() +
          ' flex-col overflow-hidden rounded-lg border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-[1px] animate-fade-in'
        "
      >
        <div class="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-secondary px-3 py-1">
          <div class="min-w-0">
            <h2 [id]="titleId" class="truncate text-xs font-semibold leading-tight text-foreground">
              {{ title() }}
            </h2>
            @if (subtitle()) {
              <p class="truncate text-[11px] leading-tight text-muted-foreground">{{ subtitle() }}</p>
            }
          </div>
          <app-icon-button icon="x" [label]="i18n.t('common.close')" [size]="13" (clicked)="closed.emit()" />
        </div>

        <div class="flex-1 min-h-0 overflow-y-auto px-3 py-2 global-scroll">
          @if (error()) {
            <app-error-alert
              [error]="error()"
              [dismissible]="true"
              extraClass="mb-2"
              (dismiss)="dismissError.emit()"
            />
          }
          <ng-content />
        </div>
      </dialog>
    }
  `,
})
export class FormModal {
  readonly i18n = inject(I18nService);
  readonly isOpen = input.required<boolean>();
  readonly title = input.required<string>();
  readonly subtitle = input<string | undefined>(undefined);
  readonly error = input<ApiError | string | string[] | null | undefined>(null);
  readonly maxWidthClass = input('max-w-lg');
  readonly closed = output<void>();
  readonly dismissError = output<void>();

  protected readonly titleId = `app-modal-title-${++nextModalId}`;
  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('dialogEl');

  constructor() {
    effect(() => {
      const open = this.isOpen();
      const dialog = this.dialogRef()?.nativeElement;
      if (!dialog) return;
      if (open) {
        if (!dialog.open) {
          if (typeof dialog.showModal === 'function') {
            dialog.showModal();
          } else {
            dialog.setAttribute('open', '');
          }
        }
      } else if (dialog.open) {
        if (typeof dialog.close === 'function') {
          dialog.close();
        } else {
          dialog.removeAttribute('open');
        }
      }
    });
  }

  protected onCancel(event: Event): void {
    event.preventDefault();
    this.closed.emit();
  }
}
