import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { I18n } from '../../../../cor/i18n';
import { Field } from '../../../../utl/frm/field/field';
import { FormActions } from '../../../../utl/frm/form-actions/form-actions';
import { Input } from '../../../../utl/frm/input/input';
import { Select, type SelectOption } from '../../../../utl/frm/select/select';
import { Textarea } from '../../../../utl/frm/textarea/textarea';
import { Alert } from '../../../../utl/uix/alert/alert';
import { TASK_STATUS, type Task, type TaskStatus } from '../tsk.type';
import { validateTaskFormPayload } from './tsk-form.util';

export { validateTaskFormPayload, type TaskFormValidationResult } from './tsk-form.util';

@Component({
  selector: 'app-tsk-form',
  imports: [Alert, Field, Input, Textarea, Select, FormActions],
  host: { class: 'block' },
  templateUrl: './tsk-form.html',
})
export class TskForm {
  protected readonly i18n = inject(I18n);

  readonly initial = input<Task | null>(null);
  readonly submitting = input(false);
  readonly serverError = input<string | null>(null);
  readonly submitted = output<Partial<Task>>();
  readonly cancelled = output<void>();

  protected readonly title = signal('');
  protected readonly description = signal('');
  protected readonly status = signal<TaskStatus>(TASK_STATUS.YELLOW);
  protected readonly titleError = signal<string | undefined>(undefined);
  protected readonly descError = signal<string | undefined>(undefined);

  protected readonly statusOptions = computed<SelectOption[]>(() => [
    { value: TASK_STATUS.RED, label: this.i18n.t('task.status.red') },
    { value: TASK_STATUS.YELLOW, label: this.i18n.t('task.status.yellow') },
    { value: TASK_STATUS.GREEN, label: this.i18n.t('task.status.green') },
  ]);

  constructor() {
    effect(() => {
      const next = this.initial();
      this.title.set(next?.title ?? '');
      this.description.set(next?.description ?? '');
      this.status.set(next?.status ?? TASK_STATUS.YELLOW);
      this.titleError.set(undefined);
      this.descError.set(undefined);
    });
  }

  protected onStatusChange(val: string): void {
    this.status.set(val as TaskStatus);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.submitting()) return;
    this.titleError.set(undefined);
    this.descError.set(undefined);

    const result = validateTaskFormPayload(
      {
        title: this.title(),
        description: this.description(),
        status: this.status(),
      },
      this.initial(),
    );

    if (!result.ok) {
      if (result.field === 'title') {
        this.titleError.set(this.i18n.t(result.errorKey));
      } else {
        this.descError.set(this.i18n.t(result.errorKey));
      }
      return;
    }

    this.submitted.emit(result.payload);
  }
}
