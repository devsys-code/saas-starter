import { Component, inject, input } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { Person } from './per.type';

@Component({
  selector: 'app-person-detail',
  template: `
    @if (row(); as person) {
      <dl class="grid grid-cols-2 gap-2 text-xs">
        <dt>{{ i18n.t('per.firstName') }}</dt><dd>{{ person.first_name }}</dd>
        <dt>{{ i18n.t('per.lastName') }}</dt><dd>{{ person.last_name }}</dd>
        <dt>{{ i18n.t('per.phone') }}</dt><dd>{{ person.phone ?? '—' }}</dd>
        <dt>{{ i18n.t('usr.email') }}</dt><dd>{{ person.email ?? '—' }}</dd>
        <dt>{{ i18n.t('auth.role') }}</dt><dd>{{ person.role ?? '—' }}</dd>
        <dt>{{ i18n.t('usr.connected') }}</dt><dd>{{ person.is_connected ? i18n.t('usr.connectedYes') : i18n.t('usr.connectedNo') }}</dd>
        <dt>Tenant ID</dt><dd class="font-mono">{{ person.tenant_id ?? '—' }}</dd>
        <dt>{{ i18n.t('per.userId') }}</dt><dd class="font-mono">{{ person.user_id }}</dd>
      </dl>
    }
  `,
})
export class PersonDetail {
  readonly i18n = inject(I18nService);
  readonly row = input<Person | null>(null);
}
