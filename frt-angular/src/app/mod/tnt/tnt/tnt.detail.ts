import { Component, inject, input } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { Tenant } from './tnt.type';

@Component({
  selector: 'app-tenant-detail',
  template: `
    @if (row(); as tenant) {
      <dl class="grid grid-cols-2 gap-2 text-xs">
        <dt>{{ i18n.t('tnt.name') }}</dt><dd>{{ tenant.name }}</dd>
        <dt>{{ i18n.t('tnt.slug') }}</dt><dd>{{ tenant.slug }}</dd>
        <dt>{{ i18n.t('tnt.countryCode') }}</dt><dd class="font-mono">{{ tenant.country_code }}</dd>
        <dt>{{ i18n.t('tnt.referenceCurrency') }}</dt><dd class="font-mono">{{ tenant.reference_currency_id }}</dd>
        <dt>{{ i18n.t('tnt.currency') }}</dt><dd class="font-mono">{{ tenant.currency_id }}</dd>
        <dt>{{ i18n.t('common.createdAt') }}</dt><dd>{{ tenant.created_at }}</dd>
      </dl>
    }
  `,
})
export class TenantDetail {
  readonly i18n = inject(I18nService);
  readonly row = input<Tenant | null>(null);
}
