import { Component, inject, input, linkedSignal } from '@angular/core';
import { form, FormField, maxLength, required, submit } from '@angular/forms/signals';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { TrafficStatus } from '../../../cor/ser/models';
import type { Subscription, SubscriptionWrite } from './sub.type';

@Component({
  selector: 'app-subscription-form',
  imports: [FormField],
  template: `
    <form class="space-y-2 text-xs" (submit)="onSubmit($event)">
      <label class="block">{{ i18n.t('auth.tenantId') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="subForm.tenant_id" />
      </label>
      <label class="block">{{ i18n.t('sub.planName') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="subForm.plan_name" />
      </label>
      <label class="block">{{ i18n.t('common.status') }}
        <select class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="subForm.status">
          <option value="green">{{ i18n.t('sub.statusGreen') }}</option>
          <option value="yellow">{{ i18n.t('sub.statusYellow') }}</option>
          <option value="red">{{ i18n.t('sub.statusRed') }}</option>
        </select>
      </label>
      <div class="flex justify-end gap-2">
        <button type="button" class="h-[25px] rounded border border-border px-2" (click)="cancel()()">{{ i18n.t('common.cancel') }}</button>
        <button type="submit" class="h-[25px] rounded bg-primary px-2 text-primary-foreground">{{ i18n.t('common.accept') }}</button>
      </div>
    </form>
  `,
})
export class SubscriptionForm {
  readonly i18n = inject(I18nService);
  readonly row = input<Subscription | null>(null);
  readonly save = input.required<(payload: SubscriptionWrite) => void>();
  readonly cancel = input.required<() => void>();
  private readonly model = linkedSignal(() => ({
    tenant_id: this.row()?.tenant_id ?? '',
    plan_name: this.row()?.plan_name ?? '',
    status: (this.row()?.status ?? 'green') as TrafficStatus,
  }));
  readonly subForm = form(this.model, (path) => {
    required(path.tenant_id);
    required(path.plan_name);
    maxLength(path.plan_name, 50);
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.subForm).then((ok) => {
      if (!ok) return;
      const value = this.model();
      this.save()({
        tenant_id: value.tenant_id.trim(),
        plan_name: value.plan_name.trim(),
        status: value.status,
      });
    });
  }
}
