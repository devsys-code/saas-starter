import { Component, computed, inject, viewChild } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { CrudModulePage } from '../../../shr/cmp/crud-module-page';
import { createCrudTable } from '../../../shr/tbl/crud-table';
import { SubscriptionDetail } from './sub.detail';
import { SubscriptionForm } from './sub.form';
import { subscriptionColumns } from './sub.list';
import { SubscriptionService } from './sub.service';
import type { Subscription, SubscriptionWrite } from './sub.type';

@Component({
  selector: 'app-subscription-page',
  imports: [CrudModulePage, SubscriptionForm, SubscriptionDetail],
  template: `
    <app-crud-module-page
      [title]="i18n.t('sub.title')"
      [entityName]="i18n.t('sub.entity')"
      [columns]="columns()"
      [table]="table"
      [service]="service"
      [canWrite]="true"
      [canDelete]="true"
      [formTemplate]="form"
      [detailTemplate]="detail"
    />
    <ng-template #form let-row let-save="save">
      <app-subscription-form [row]="row" [save]="save" [cancel]="close" />
    </ng-template>
    <ng-template #detail let-row>
      <app-subscription-detail [row]="row" />
    </ng-template>
  `,
})
export class SubscriptionPage {
  readonly i18n = inject(I18nService);
  readonly service = inject(SubscriptionService);
  readonly table = createCrudTable<Subscription, SubscriptionWrite, Partial<SubscriptionWrite>>(this.service);
  readonly columns = computed(() => subscriptionColumns(this.i18n));
  private readonly page = viewChild(CrudModulePage);
  readonly close = (): void => this.page()?.close();
}
