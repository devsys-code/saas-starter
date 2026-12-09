import { Component, inject, input } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { Subscription } from './sub.type';

@Component({
  selector: 'app-subscription-detail',
  template: `
    @if (row(); as item) {
      <dl class="grid grid-cols-2 gap-2 text-xs">
        <dt>{{ i18n.t('sub.plan') }}</dt><dd>{{ item.plan_name }}</dd>
        <dt>{{ i18n.t('sub.amount') }}</dt><dd class="font-mono">{{ item.amount }}</dd>
        <dt>{{ i18n.t('sub.currency') }}</dt><dd class="font-mono">{{ item.currency_id }}</dd>
        <dt>{{ i18n.t('common.status') }}</dt><dd>{{ item.status }}</dd>
        <dt>{{ i18n.t('sub.startDate') }}</dt><dd>{{ item.start_date }}</dd>
        <dt>{{ i18n.t('sub.endDate') }}</dt><dd>{{ item.end_date }}</dd>
      </dl>
    }
  `,
})
export class SubscriptionDetail {
  readonly i18n = inject(I18nService);
  readonly row = input<Subscription | null>(null);
}
