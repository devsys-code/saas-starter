import { Component, inject, input } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { Payment } from './pay.type';

@Component({
  selector: 'app-payment-detail',
  template: `
    @if (row(); as item) {
      <dl class="grid grid-cols-2 gap-2 text-xs">
        <dt>{{ i18n.t('pay.amount') }}</dt><dd>{{ item.amount }} {{ item.currency }}</dd>
        <dt>{{ i18n.t('common.status') }}</dt><dd>{{ item.status }}</dd>
        <dt>{{ i18n.t('pay.paidAt') }}</dt><dd>{{ item.paid_at }}</dd>
        <dt>{{ i18n.t('pay.subscriptionId') }}</dt><dd class="font-mono">{{ item.subscription_id }}</dd>
      </dl>
    }
  `,
})
export class PaymentDetail {
  readonly i18n = inject(I18nService);
  readonly row = input<Payment | null>(null);
}
