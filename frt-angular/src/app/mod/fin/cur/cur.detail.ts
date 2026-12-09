import { Component, inject, input } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { Currency } from './cur.type';

@Component({
  selector: 'app-currency-detail',
  template: `
    @if (row(); as cur) {
      <dl class="grid grid-cols-2 gap-2 text-xs">
        <dt>{{ i18n.t('cur.code') }}</dt><dd class="font-mono">{{ cur.code }}</dd>
        <dt>{{ i18n.t('cur.name') }}</dt><dd>{{ cur.name }}</dd>
        <dt>{{ i18n.t('cur.symbol') }}</dt><dd>{{ cur.symbol }}</dd>
        <dt>{{ i18n.t('cur.decimals') }}</dt><dd>{{ cur.decimals }}</dd>
        <dt>{{ i18n.t('cur.isBase') }}</dt><dd>{{ cur.is_base ? i18n.t('common.yes') : i18n.t('common.no') }}</dd>
        <dt>{{ i18n.t('cur.allowsSubscription') }}</dt><dd>{{ cur.allows_subscription ? i18n.t('common.yes') : i18n.t('common.no') }}</dd>
        <dt>{{ i18n.t('common.createdAt') }}</dt><dd>{{ cur.created_at }}</dd>
      </dl>
    }
  `,
})
export class CurrencyDetail {
  readonly i18n = inject(I18nService);
  readonly row = input<Currency | null>(null);
}
