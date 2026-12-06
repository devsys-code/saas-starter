import { Component, computed, inject, viewChild } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { AuthService } from '../../../cor/ser/auth.service';
import { APP_POLICY, hasAllowedRole } from '../../../cor/ser/models';
import { CrudModulePage } from '../../../shr/cmp/crud-module-page';
import { createCrudTable } from '../../../shr/tbl/crud-table';
import { TaskDetail } from './tsk.detail';
import { TaskForm } from './tsk.form';
import { taskColumns } from './tsk.list';
import { TaskService } from './tsk.service';
import type { Task, TaskWrite } from './tsk.type';

@Component({
  selector: 'app-task-page',
  imports: [CrudModulePage, TaskForm, TaskDetail],
  template: `
    <app-crud-module-page
      [title]="i18n.t('tsk.title')"
      [entityName]="i18n.t('tsk.entity')"
      [columns]="columns()"
      [table]="table"
      [service]="service"
      [canWrite]="canWrite()"
      [canDelete]="canAdmin()"
      [formTemplate]="form"
      [detailTemplate]="detail"
    />
    <ng-template #form let-row let-save="save">
      <app-task-form [row]="row" [save]="save" [cancel]="close" />
    </ng-template>
    <ng-template #detail let-row>
      <app-task-detail [row]="row" />
    </ng-template>
  `,
})
export class TaskPage {
  readonly i18n = inject(I18nService);
  private readonly auth = inject(AuthService);
  readonly service = inject(TaskService);
  readonly table = createCrudTable<Task, TaskWrite, Partial<TaskWrite>>(this.service);
  readonly columns = computed(() => taskColumns(this.i18n));
  readonly canWrite = computed(() => hasAllowedRole(this.auth.user()?.role, APP_POLICY.write));
  readonly canAdmin = computed(() => hasAllowedRole(this.auth.user()?.role, APP_POLICY.adminOnly));
  private readonly page = viewChild(CrudModulePage);
  readonly close = (): void => this.page()?.close();
}
