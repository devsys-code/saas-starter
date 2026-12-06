import { Component, inject } from '@angular/core';
import { I18nService } from '../../cor/i18n/i18n.service';
import { AuthService } from '../../cor/ser/auth.service';

@Component({
  selector: 'app-profile',
  template: `
    @if (auth.user(); as user) {
      <section class="mx-auto max-w-lg space-y-2 rounded-lg border border-border bg-card p-4 text-xs">
        <h1 class="text-sm font-semibold">{{ i18n.t('auth.profileTitle') }}</h1>
        <p class="text-muted">{{ i18n.t('auth.profileSubtitle') }}</p>
        <dl class="grid grid-cols-2 gap-2">
          <dt>{{ i18n.t('auth.emailLabel') }}</dt><dd>{{ user.email }}</dd>
          <dt>{{ i18n.t('auth.role') }}</dt><dd>{{ user.role }}</dd>
          <dt>{{ i18n.t('auth.tenantId') }}</dt><dd class="font-mono">{{ user.tenant_id }}</dd>
        </dl>
      </section>
    }
  `,
})
export class ProfilePage {
  readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);
}
