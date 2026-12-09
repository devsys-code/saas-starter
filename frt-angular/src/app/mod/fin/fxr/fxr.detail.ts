import { Component, inject, input } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { ExchangeRate } from './fxr.type';

@Component({
  selector: 'app-exchange-rate-detail',
  template: `
    @if (row(); as item) {
      <dl class="grid grid-cols-2 gap-2 text-xs">
        <dt>{{ i18n.t('fxr.fromCurrency') }}</dt><dd class="font-mono">{{ item.from_currency_id }}</dd>
        <dt>{{ i18n.t('fxr.toCurrency') }}</dt><dd class="font-mono">{{ item.to_currency_id }}</dd>
        <dt>{{ i18n.t('fxr.rate') }}</dt><dd class="font-mono">{{ item.rate }}</dd>
        <dt>{{ i18n.t('fxr.effectiveAt') }}</dt><dd>{{ item.effective_at }}</dd>
        <dt>{{ i18n.t('fxr.source') }}</dt><dd>{{ item.source ?? '—' }}</dd>
        <dt>{{ i18n.t('common.createdAt') }}</dt><dd>{{ item.created_at }}</dd>
      </dl>
    }
  `,
})
export class ExchangeRateDetail {
  readonly i18n = inject(I18nService);
  readonly row = input<ExchangeRate | null>(null);
}
