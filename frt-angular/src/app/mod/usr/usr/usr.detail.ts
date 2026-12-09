import { Component, inject, input } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { UserRecord } from './usr.type';

@Component({
  selector: 'app-user-detail',
  template: `
    @if (row(); as user) {
      <dl class="grid grid-cols-2 gap-2 text-xs">
        <dt>{{ i18n.t('usr.email') }}</dt><dd>{{ user.email }}</dd>
        <dt>{{ i18n.t('auth.role') }}</dt><dd>{{ user.role }}</dd>
        <dt>{{ i18n.t('usr.connected') }}</dt><dd>{{ user.is_connected ? i18n.t('usr.connectedYes') : i18n.t('usr.connectedNo') }}</dd>
        <dt>{{ i18n.t('auth.tenantId') }}</dt><dd class="font-mono">{{ user.tenant_id }}</dd>
      </dl>
    }
  `,
})
export class UserDetail {
  readonly i18n = inject(I18nService);
  readonly row = input<UserRecord | null>(null);
}
