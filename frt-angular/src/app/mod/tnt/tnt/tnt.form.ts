import { Component, inject, input, linkedSignal } from '@angular/core';
import { form, FormField, maxLength, minLength, pattern, required, submit } from '@angular/forms/signals';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { Tenant, TenantWrite } from './tnt.type';

@Component({
  selector: 'app-tenant-form',
  imports: [FormField],
  template: `
    <form class="space-y-2 text-xs" (submit)="onSubmit($event)">
      <label class="block">{{ i18n.t('tnt.name') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="tenantForm.name" />
      </label>
      <div class="grid grid-cols-2 gap-2">
        <label class="block">{{ i18n.t('tnt.slug') }}
          <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="tenantForm.slug" />
        </label>
        <label class="block">{{ i18n.t('tnt.countryCode') }}
          <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="tenantForm.country_code" />
        </label>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <label class="block">{{ i18n.t('tnt.referenceCurrency') }}
          <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2 font-mono" [formField]="tenantForm.reference_currency_id" />
        </label>
        <label class="block">{{ i18n.t('tnt.currency') }}
          <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2 font-mono" [formField]="tenantForm.currency_id" />
        </label>
      </div>
      <div class="flex justify-end gap-2">
        <button type="button" class="h-[25px] rounded border border-border px-2" (click)="cancel()()">{{ i18n.t('common.cancel') }}</button>
        <button type="submit" class="h-[25px] rounded bg-primary px-2 text-primary-foreground">{{ i18n.t('common.accept') }}</button>
      </div>
    </form>
  `,
})
export class TenantForm {
  readonly i18n = inject(I18nService);
  readonly row = input<Tenant | null>(null);
  readonly save = input.required<(payload: TenantWrite) => void>();
  readonly cancel = input.required<() => void>();
  private readonly model = linkedSignal(() => ({
    name: this.row()?.name ?? '',
    slug: this.row()?.slug ?? '',
    country_code: this.row()?.country_code ?? 'US',
    reference_currency_id: this.row()?.reference_currency_id ?? '',
    currency_id: this.row()?.currency_id ?? '',
  }));
  readonly tenantForm = form(this.model, (path) => {
    required(path.name);
    maxLength(path.name, 120);
    required(path.slug);
    maxLength(path.slug, 80);
    pattern(path.slug, /^[a-z0-9-]+$/);
    required(path.country_code);
    minLength(path.country_code, 2);
    maxLength(path.country_code, 2);
    pattern(path.country_code, /^[A-Za-z]{2}$/);
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.tenantForm, async () => {
      const value = this.model();
      const refId = value.reference_currency_id.trim();
      const curId = value.currency_id.trim();
      this.save()({
        name: value.name.trim(),
        slug: value.slug.trim(),
        country_code: value.country_code.trim().toUpperCase(),
        ...(refId ? { reference_currency_id: refId } : {}),
        ...(curId ? { currency_id: curId } : {}),
      });
    });
  }
}
