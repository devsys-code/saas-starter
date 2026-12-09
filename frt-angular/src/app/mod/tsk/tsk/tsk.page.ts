import { Component, computed, inject, signal, TemplateRef, viewChild } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { AuthService } from '../../../cor/ser/auth.service';
import { APP_POLICY, hasAllowedRole } from '../../../cor/ser/models';
import { CrudModulePage } from '../../../shr/cmp/crud-module-page';
import { TrafficStatusBadge } from '../../../shr/cmp/uix/status-badge';
import { createCrudTable } from '../../../shr/tbl/crud-table';
import { formatDateOnly, formatIsoDate, shortUuid } from '../../../shr/utl/format.utl';
import { TaskDetail } from './tsk.detail';
import { TaskForm } from './tsk.form';
import { taskColumns } from './tsk.list';
import { TaskService } from './tsk.service';
import { formatTaskPrice, loadTaskPricingMap } from './tsk.util';
import type { Task, TaskPricingMap, TaskWrite } from './tsk.type';

@Component({
  selector: 'app-task-page',
  imports: [CrudModulePage, TaskForm, TaskDetail, TrafficStatusBadge],
  template: `
    <app-crud-module-page
      [title]="i18n.t('tsk.title')"
      [entityName]="i18n.t('tsk.entity')"
      [columns]="columns()"
      [table]="table"
      [service]="service"
      [canWrite]="canWrite()"
      [canDelete]="canAdmin()"
      [canRestore]="canAdmin()"
      [getRecordLabel]="recordLabel"
      [formTemplate]="form"
      [detailTemplate]="detail"
    />

    <ng-template #titleCell let-row>
      <span class="font-medium">{{ row.title }}</span>
    </ng-template>
    <ng-template #priceCell let-row>
      @if (formatPrice(row); as p) {
        <span class="font-mono font-medium">
          {{ p.primary }}
          @if (p.converted) {
            <span class="ml-1 text-[11px] text-muted-foreground">({{ p.converted }})</span>
          }
        </span>
      }
    </ng-template>
    <ng-template #statusCell let-row>
      <app-traffic-status-badge [status]="row.status" />
    </ng-template>
    <ng-template #dueDateCell let-row>
      <span class="text-muted-foreground">{{ formatDateOnly(row.due_date) }}</span>
    </ng-template>
    <ng-template #userCell let-row>
      <span class="font-mono text-[11px] text-muted-foreground" [title]="row.user_id ?? ''">
        {{ shortUuid(row.user_id) }}
      </span>
    </ng-template>
    <ng-template #tenantCell let-row>
      <span class="font-mono text-[11px] text-muted-foreground" [title]="row.tenant_id">
        {{ shortUuid(row.tenant_id) }}
      </span>
    </ng-template>
    <ng-template #createdCell let-row>
      <span class="text-muted-foreground">{{ formatIsoDate(row.created_at) }}</span>
    </ng-template>

    <ng-template #form let-row let-save="save" let-isSubmitting="isSubmitting">
      <app-task-form
        [row]="row"
        [pricingMap]="pricingMap()"
        [save]="save"
        [cancel]="close"
        [isSubmitting]="isSubmitting"
      />
    </ng-template>
    <ng-template #detail let-row>
      <app-task-detail [row]="row" [pricingMap]="pricingMap()" />
    </ng-template>
  `,
})
export class TaskPage {
  readonly i18n = inject(I18nService);
  private readonly auth = inject(AuthService);
  readonly service = inject(TaskService);
  readonly table = createCrudTable<Task, TaskWrite, Partial<TaskWrite>>(this.service);

  private readonly titleTpl = viewChild<TemplateRef<{ $implicit: Task }>>('titleCell');
  private readonly priceTpl = viewChild<TemplateRef<{ $implicit: Task }>>('priceCell');
  private readonly statusTpl = viewChild<TemplateRef<{ $implicit: Task }>>('statusCell');
  private readonly dueDateTpl = viewChild<TemplateRef<{ $implicit: Task }>>('dueDateCell');
  private readonly userTpl = viewChild<TemplateRef<{ $implicit: Task }>>('userCell');
  private readonly tenantTpl = viewChild<TemplateRef<{ $implicit: Task }>>('tenantCell');
  private readonly createdTpl = viewChild<TemplateRef<{ $implicit: Task }>>('createdCell');

  readonly pricingMap = signal<TaskPricingMap>({});

  readonly columns = computed(() =>
    taskColumns(
      this.i18n,
      {
        title: this.titleTpl(),
        price: this.priceTpl(),
        status: this.statusTpl(),
        dueDate: this.dueDateTpl(),
        user: this.userTpl(),
        tenant: this.tenantTpl(),
        createdAt: this.createdTpl(),
      },
      this.pricingMap(),
    ),
  );

  constructor() {
    const isTenant = this.auth.user()?.role === 'tenant';
    void loadTaskPricingMap(isTenant)
      .then((m) => this.pricingMap.set(m))
      .catch(() => undefined);
  }

  protected formatPrice(row: Task) {
    return formatTaskPrice(row.price, this.pricingMap()[row.tenant_id]);
  }

  readonly canWrite = computed(() => hasAllowedRole(this.auth.user()?.role, APP_POLICY.write));
  readonly canAdmin = computed(() => hasAllowedRole(this.auth.user()?.role, APP_POLICY.adminOnly));
  private readonly page = viewChild(CrudModulePage);
  readonly close = (): void => this.page()?.close();
  readonly recordLabel = (row: Task): string => row.title;

  protected readonly formatDateOnly = formatDateOnly;
  protected readonly formatIsoDate = formatIsoDate;
  protected readonly shortUuid = shortUuid;
}
