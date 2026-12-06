import { Component, inject, input, linkedSignal } from '@angular/core';
import { form, FormField, maxLength, required, submit } from '@angular/forms/signals';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { AuthService } from '../../../cor/ser/auth.service';
import type { TrafficStatus } from '../../../cor/ser/models';
import type { Task, TaskWrite } from './tsk.type';

@Component({
  selector: 'app-task-form',
  imports: [FormField],
  template: `
    <form class="space-y-2 text-xs" (submit)="onSubmit($event)">
      @if (auth.user()?.role === 'tenant' && !row()) {
        <label class="block">{{ i18n.t('auth.tenantId') }}
          <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="taskForm.tenant_id" />
        </label>
      }
      <label class="block">{{ i18n.t('tsk.titleCol') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="taskForm.title" />
      </label>
      <label class="block">{{ i18n.t('tsk.description') }}
        <textarea class="mt-1 w-full rounded border border-input bg-surface px-2 py-1" rows="3" [formField]="taskForm.description"></textarea>
      </label>
      <label class="block">{{ i18n.t('common.status') }}
        <select class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="taskForm.status">
          <option value="yellow">{{ i18n.t('tsk.statusYellow') }}</option>
          <option value="green">{{ i18n.t('tsk.statusGreen') }}</option>
          <option value="red">{{ i18n.t('tsk.statusRed') }}</option>
        </select>
      </label>
      <label class="block">{{ i18n.t('tsk.dueDate') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" type="date" [formField]="taskForm.due_date" />
      </label>
      <label class="block">{{ i18n.t('tsk.assignedUser') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="taskForm.user_id" [placeholder]="i18n.t('tsk.unassigned')" />
      </label>
      <div class="flex justify-end gap-2">
        <button type="button" class="h-[25px] rounded border border-border px-2" (click)="cancel()()">{{ i18n.t('common.cancel') }}</button>
        <button type="submit" class="h-[25px] rounded bg-primary px-2 text-primary-foreground">{{ i18n.t('common.accept') }}</button>
      </div>
    </form>
  `,
})
export class TaskForm {
  readonly i18n = inject(I18nService);
  readonly auth = inject(AuthService);
  readonly row = input<Task | null>(null);
  readonly save = input.required<(payload: TaskWrite) => void>();
  readonly cancel = input.required<() => void>();
  private readonly model = linkedSignal(() => {
    const row = this.row();
    return {
      tenant_id: row?.tenant_id ?? '',
      title: row?.title ?? '',
      description: row?.description ?? '',
      status: (row?.status ?? 'yellow') as TrafficStatus,
      due_date: row?.due_date?.slice(0, 10) ?? '',
      user_id: row?.user_id ?? '',
    };
  });
  readonly taskForm = form(this.model, (path) => {
    required(path.title);
    maxLength(path.title, 150);
    maxLength(path.description, 2000);
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.taskForm).then((ok) => {
      if (!ok) return;
      const value = this.model();
      const payload: TaskWrite = {
        title: value.title.trim(),
        description: value.description.trim() ? value.description.trim() : null,
        status: value.status,
        due_date: value.due_date || null,
        user_id: value.user_id.trim() ? value.user_id.trim() : null,
      };
      if (!this.row() && this.auth.user()?.role === 'tenant' && value.tenant_id.trim()) {
        payload.tenant_id = value.tenant_id.trim();
      }
      this.save()(payload);
    });
  }
}
