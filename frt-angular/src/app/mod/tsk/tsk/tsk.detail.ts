import { Component, inject, input } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { DetailField } from '../../../shr/cmp/uix/detail-field';
import { DetailList } from '../../../shr/cmp/uix/detail-list';
import { MetadataBox } from '../../../shr/cmp/uix/metadata-box';
import { TrafficStatusBadge } from '../../../shr/cmp/uix/status-badge';
import { formatDateOnly } from '../../../shr/utl/format.utl';
import type { Task } from './tsk.type';

@Component({
  selector: 'app-task-detail',
  imports: [DetailList, DetailField, TrafficStatusBadge, MetadataBox],
  template: `
    @if (row(); as task) {
      <div>
        <app-detail-list>
          <app-detail-field [label]="i18n.t('tsk.titleCol')" [value]="task.title" [fullWidth]="true" />
          <app-detail-field [label]="i18n.t('tsk.price')" [value]="task.price" [mono]="true" />
          <app-detail-field [label]="i18n.t('common.status')" [hasCustomContent]="true">
            <app-traffic-status-badge [status]="task.status" />
          </app-detail-field>
          <app-detail-field [label]="i18n.t('tsk.dueDate')" [value]="formatDateOnly(task.due_date)" />
          <app-detail-field label="Tenant ID" [value]="task.tenant_id" [mono]="true" />
          <app-detail-field [label]="i18n.t('tsk.assignedUser')" [value]="task.user_id" [mono]="true" />
          <app-detail-field [label]="i18n.t('tsk.description')" [value]="task.description" [fullWidth]="true" />
        </app-detail-list>
        <app-metadata-box [record]="task" />
      </div>
    }
  `,
})
export class TaskDetail {
  readonly i18n = inject(I18nService);
  readonly row = input<Task | null>(null);
  protected readonly formatDateOnly = formatDateOnly;
}
