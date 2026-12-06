import { Component, inject, input, linkedSignal } from '@angular/core';
import { form, FormField, maxLength, pattern, required, submit } from '@angular/forms/signals';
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
      <label class="block">{{ i18n.t('tnt.slug') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="tenantForm.slug" />
      </label>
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
  }));
  readonly tenantForm = form(this.model, (path) => {
    required(path.name);
    maxLength(path.name, 120);
    required(path.slug);
    maxLength(path.slug, 80);
    pattern(path.slug, /^[a-z0-9-]+$/);
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.tenantForm).then((ok) => {
      if (!ok) return;
      const value = this.model();
      this.save()({ name: value.name.trim(), slug: value.slug.trim() });
    });
  }
}
