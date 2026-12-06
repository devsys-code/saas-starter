import { Component, computed, inject, input, output } from '@angular/core';
import { I18nService } from '../../cor/i18n/i18n.service';
import { IconButton } from '../cmp/uix/icon-button';

@Component({
  selector: 'app-crud-action-buttons',
  imports: [IconButton],
  template: `
    <div class="inline-flex items-center justify-center gap-2">
      <app-icon-button
        icon="eye"
        [label]="detailLabel()"
        variant="info"
        [size]="13"
        (clicked)="detail.emit()"
      />

      @if (isActive() && canWrite()) {
        <app-icon-button
          icon="pencil"
          [label]="editLabel()"
          variant="warning"
          [size]="13"
          (clicked)="edit.emit()"
        />
      }

      @if (isActive() && canDelete()) {
        <app-icon-button
          icon="trash-2"
          [label]="deleteLabel()"
          variant="danger"
          [size]="13"
          (clicked)="remove.emit()"
        />
      }

      @if (!isActive() && canRestore()) {
        <app-icon-button
          icon="rotate-ccw"
          [label]="restoreLabel()"
          variant="success"
          [size]="13"
          (clicked)="restore.emit()"
        />
      }
    </div>
  `,
})
export class CrudActionButtons {
  readonly i18n = inject(I18nService);
  readonly isActive = input.required<boolean>();
  readonly canWrite = input(false);
  readonly canDelete = input(false);
  readonly canRestore = input(false);
  readonly recordLabel = input<string | undefined>(undefined);

  readonly detail = output<void>();
  readonly edit = output<void>();
  readonly remove = output<void>();
  readonly restore = output<void>();

  private readonly suffix = computed(() => (this.recordLabel() ? ` ${this.recordLabel()}` : ''));
  protected readonly detailLabel = computed(() => `${this.i18n.t('common.detail')}${this.suffix()}`);
  protected readonly editLabel = computed(() => `${this.i18n.t('common.edit')}${this.suffix()}`);
  protected readonly deleteLabel = computed(() => `${this.i18n.t('common.delete')}${this.suffix()}`);
  protected readonly restoreLabel = computed(() => `${this.i18n.t('common.restore')}${this.suffix()}`);
}
