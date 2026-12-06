import { Component, computed, inject, viewChild } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { AuthService } from '../../../cor/ser/auth.service';
import { APP_POLICY, hasAllowedRole } from '../../../cor/ser/models';
import { CrudModulePage } from '../../../shr/cmp/crud-module-page';
import { createCrudTable } from '../../../shr/tbl/crud-table';
import { TenantDetail } from './tnt.detail';
import { TenantForm } from './tnt.form';
import { tenantColumns } from './tnt.list';
import { TenantService } from './tnt.service';
import type { Tenant, TenantWrite } from './tnt.type';

@Component({
  selector: 'app-tenant-page',
  imports: [CrudModulePage, TenantForm, TenantDetail],
  template: `
    <app-crud-module-page
      [title]="i18n.t('tnt.title')"
      [entityName]="i18n.t('tnt.entity')"
      [columns]="columns()"
      [table]="table"
      [service]="service"
      [canWrite]="canAdmin()"
      [canDelete]="canAdmin()"
      [formTemplate]="form"
      [detailTemplate]="detail"
    />
    <ng-template #form let-row let-save="save">
      <app-tenant-form [row]="row" [save]="save" [cancel]="close" />
    </ng-template>
    <ng-template #detail let-row>
      <app-tenant-detail [row]="row" />
    </ng-template>
  `,
})
export class TenantPage {
  readonly i18n = inject(I18nService);
  private readonly auth = inject(AuthService);
  readonly service = inject(TenantService);
  readonly table = createCrudTable<Tenant, TenantWrite, Partial<TenantWrite>>(this.service);
  readonly columns = computed(() => tenantColumns(this.i18n));
  readonly canAdmin = computed(() => hasAllowedRole(this.auth.user()?.role, APP_POLICY.tenantOnly));
  private readonly page = viewChild(CrudModulePage);
  readonly close = (): void => this.page()?.close();
}
