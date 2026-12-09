import { Component, computed, inject, viewChild } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { AuthService } from '../../../cor/ser/auth.service';
import { APP_POLICY, hasAllowedRole } from '../../../cor/ser/models';
import { CrudModulePage } from '../../../shr/cmp/crud-module-page';
import { createCrudTable } from '../../../shr/tbl/crud-table';
import { CurrencyDetail } from './cur.detail';
import { CurrencyForm } from './cur.form';
import { currencyColumns } from './cur.list';
import { CurrencyService } from './cur.service';
import type { Currency, CurrencyWrite } from './cur.type';

@Component({
  selector: 'app-currency-page',
  imports: [CrudModulePage, CurrencyForm, CurrencyDetail],
  template: `
    <app-crud-module-page
      [title]="i18n.t('cur.title')"
      [entityName]="i18n.t('cur.entity')"
      [columns]="columns()"
      [table]="table"
      [service]="service"
      [canWrite]="canAdmin()"
      [canDelete]="canAdmin()"
      [formTemplate]="form"
      [detailTemplate]="detail"
    />
    <ng-template #form let-row let-save="save">
      <app-currency-form [row]="row" [save]="save" [cancel]="close" />
    </ng-template>
    <ng-template #detail let-row>
      <app-currency-detail [row]="row" />
    </ng-template>
  `,
})
export class CurrencyPage {
  readonly i18n = inject(I18nService);
  private readonly auth = inject(AuthService);
  readonly service = inject(CurrencyService);
  readonly table = createCrudTable<Currency, CurrencyWrite, Partial<CurrencyWrite>>(this.service);
  readonly columns = computed(() => currencyColumns(this.i18n));
  readonly canAdmin = computed(() => hasAllowedRole(this.auth.user()?.role, APP_POLICY.tenantOnly));
  private readonly page = viewChild(CrudModulePage);
  readonly close = (): void => this.page()?.close();
}
