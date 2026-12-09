import { Component, computed, inject, input } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { DetailField } from '../../../shr/cmp/uix/detail-field';
import { DetailList } from '../../../shr/cmp/uix/detail-list';
import { MetadataBox } from '../../../shr/cmp/uix/metadata-box';
import { TrafficStatusBadge } from '../../../shr/cmp/uix/status-badge';
import { formatDateOnly } from '../../../shr/utl/format.utl';
import { formatTaskPrice } from './tsk.service';
import type { Task, TaskPricingMap } from './tsk.type';

@Component({
  selector: 'app-task-detail',
  imports: [DetailList, DetailField, TrafficStatusBadge, MetadataBox],
  template: `
    @if (row(); as task) {
      <div>
        <app-detail-list>
          <app-detail-field [label]="i18n.t('tsk.titleCol')" [value]="task.title" [fullWidth]="true" />
          @if (formatted(); as p) {
            <app-detail-field [label]="i18n.t('tsk.price')" [value]="p.primary" [mono]="true" />
            @if (p.converted) {
              <app-detail-field [label]="i18n.t('tsk.localEquivalent')" [value]="p.converted" [mono]="true" />
            }
          }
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
  readonly pricingMap = input<TaskPricingMap>({});
  protected readonly formatDateOnly = formatDateOnly;
  protected readonly formatted = computed(() => {
    const task = this.row();
    if (!task) return null;
    return formatTaskPrice(task.price, this.pricingMap()[task.tenant_id]);
  });
}
