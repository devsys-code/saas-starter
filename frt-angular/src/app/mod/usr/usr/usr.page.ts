import { Component, computed, inject, viewChild } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { AuthService } from '../../../cor/ser/auth.service';
import { APP_POLICY, hasAllowedRole } from '../../../cor/ser/models';
import { CrudModulePage } from '../../../shr/cmp/crud-module-page';
import { createCrudTable } from '../../../shr/tbl/crud-table';
import { UserDetail } from './usr.detail';
import { UserForm } from './usr.form';
import { userColumns } from './usr.list';
import { UserService } from './usr.service';
import type { UserRecord, UserWrite } from './usr.type';

@Component({
  selector: 'app-user-page',
  imports: [CrudModulePage, UserForm, UserDetail],
  template: `
    <app-crud-module-page
      [title]="i18n.t('usr.title')"
      [entityName]="i18n.t('usr.entity')"
      [columns]="columns()"
      [table]="table"
      [service]="service"
      [canCreate]="false"
      [canWrite]="canAdmin()"
      [canDelete]="false"
      [formTemplate]="form"
      [detailTemplate]="detail"
    />
    <ng-template #form let-row let-save="save">
      <app-user-form [row]="row" [save]="save" [cancel]="close" />
    </ng-template>
    <ng-template #detail let-row>
      <app-user-detail [row]="row" />
    </ng-template>
  `,
})
export class UserPage {
  readonly i18n = inject(I18nService);
  private readonly auth = inject(AuthService);
  readonly service = inject(UserService);
  readonly table = createCrudTable<UserRecord, UserWrite, Partial<UserWrite>>(this.service);
  readonly columns = computed(() => userColumns(this.i18n));
  readonly canAdmin = computed(() => hasAllowedRole(this.auth.user()?.role, APP_POLICY.adminOnly));
  private readonly page = viewChild(CrudModulePage);
  readonly close = (): void => this.page()?.close();
}
