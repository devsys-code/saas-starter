import { Component, computed, inject, viewChild } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { AuthService } from '../../../cor/ser/auth.service';
import { APP_POLICY, hasAllowedRole } from '../../../cor/ser/models';
import { CrudModulePage } from '../../../shr/cmp/crud-module-page';
import { createCrudTable } from '../../../shr/tbl/crud-table';
import { ExchangeRateDetail } from './fxr.detail';
import { ExchangeRateForm } from './fxr.form';
import { exchangeRateColumns } from './fxr.list';
import { ExchangeRateService } from './fxr.service';
import type { ExchangeRate, ExchangeRateWrite } from './fxr.type';

@Component({
  selector: 'app-exchange-rate-page',
  imports: [CrudModulePage, ExchangeRateForm, ExchangeRateDetail],
  template: `
    <app-crud-module-page
      [title]="i18n.t('fxr.title')"
      [entityName]="i18n.t('fxr.entity')"
      [columns]="columns()"
      [table]="table"
      [service]="service"
      [canWrite]="canAdmin()"
      [canDelete]="canAdmin()"
      [formTemplate]="form"
      [detailTemplate]="detail"
    />
    <ng-template #form let-row let-save="save">
      <app-exchange-rate-form [row]="row" [save]="save" [cancel]="close" />
    </ng-template>
    <ng-template #detail let-row>
      <app-exchange-rate-detail [row]="row" />
    </ng-template>
  `,
})
export class ExchangeRatePage {
  readonly i18n = inject(I18nService);
  private readonly auth = inject(AuthService);
  readonly service = inject(ExchangeRateService);
  readonly table = createCrudTable<ExchangeRate, ExchangeRateWrite, Partial<ExchangeRateWrite>>(this.service);
  readonly columns = computed(() => exchangeRateColumns(this.i18n));
  readonly canAdmin = computed(() => hasAllowedRole(this.auth.user()?.role, APP_POLICY.tenantOnly));
  private readonly page = viewChild(CrudModulePage);
  readonly close = (): void => this.page()?.close();
}
