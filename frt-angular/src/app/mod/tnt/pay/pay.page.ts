import { Component, computed, inject, viewChild } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { CrudModulePage } from '../../../shr/cmp/crud-module-page';
import { createCrudTable } from '../../../shr/tbl/crud-table';
import { PaymentDetail } from './pay.detail';
import { PaymentForm } from './pay.form';
import { paymentColumns } from './pay.list';
import { PaymentService } from './pay.service';
import type { Payment, PaymentWrite } from './pay.type';

@Component({
  selector: 'app-payment-page',
  imports: [CrudModulePage, PaymentForm, PaymentDetail],
  template: `
    <app-crud-module-page
      [title]="i18n.t('pay.title')"
      [entityName]="i18n.t('pay.entity')"
      [columns]="columns()"
      [table]="table"
      [service]="service"
      [canWrite]="true"
      [canDelete]="true"
      [formTemplate]="form"
      [detailTemplate]="detail"
    />
    <ng-template #form let-row let-save="save">
      <app-payment-form [row]="row" [save]="save" [cancel]="close" />
    </ng-template>
    <ng-template #detail let-row>
      <app-payment-detail [row]="row" />
    </ng-template>
  `,
})
export class PaymentPage {
  readonly i18n = inject(I18nService);
  readonly service = inject(PaymentService);
  readonly table = createCrudTable<Payment, PaymentWrite, Partial<PaymentWrite>>(this.service);
  readonly columns = computed(() => paymentColumns(this.i18n));
  private readonly page = viewChild(CrudModulePage);
  readonly close = (): void => this.page()?.close();
}
