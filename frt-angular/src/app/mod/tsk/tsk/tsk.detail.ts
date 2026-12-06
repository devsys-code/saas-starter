import { Component, inject, input } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { Task } from './tsk.type';

@Component({
  selector: 'app-task-detail',
  template: `
    @if (row(); as task) {
      <dl class="grid grid-cols-2 gap-2 text-xs">
        <dt>{{ i18n.t('tsk.titleCol') }}</dt><dd>{{ task.title }}</dd>
        <dt>{{ i18n.t('tsk.description') }}</dt><dd>{{ task.description }}</dd>
        <dt>{{ i18n.t('common.status') }}</dt><dd>{{ task.status }}</dd>
        <dt>{{ i18n.t('tsk.dueDate') }}</dt><dd>{{ task.due_date }}</dd>
        <dt>{{ i18n.t('common.createdAt') }}</dt><dd>{{ task.created_at }}</dd>
      </dl>
    }
  `,
})
export class TaskDetail {
  readonly i18n = inject(I18nService);
  readonly row = input<Task | null>(null);
}
