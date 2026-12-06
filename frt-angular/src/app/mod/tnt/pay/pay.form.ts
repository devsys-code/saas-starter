import { Component, inject, input, linkedSignal } from '@angular/core';
import { form, FormField, maxLength, min, required, submit } from '@angular/forms/signals';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { TrafficStatus } from '../../../cor/ser/models';
import type { Payment, PaymentWrite } from './pay.type';

@Component({
  selector: 'app-payment-form',
  imports: [FormField],
  template: `
    <form class="space-y-2 text-xs" (submit)="onSubmit($event)">
      <label class="block">{{ i18n.t('pay.subscriptionId') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="payForm.subscription_id" />
      </label>
      <label class="block">{{ i18n.t('pay.amount') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" type="number" step="0.01" [formField]="payForm.amount" />
      </label>
      <label class="block">{{ i18n.t('pay.currency') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="payForm.currency" />
      </label>
      <label class="block">{{ i18n.t('common.status') }}
        <select class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="payForm.status">
          <option value="green">{{ i18n.t('pay.statusGreen') }}</option>
          <option value="yellow">{{ i18n.t('pay.statusYellow') }}</option>
          <option value="red">{{ i18n.t('pay.statusRed') }}</option>
        </select>
      </label>
      <div class="flex justify-end gap-2">
        <button type="button" class="h-[25px] rounded border border-border px-2" (click)="cancel()()">{{ i18n.t('common.cancel') }}</button>
        <button type="submit" class="h-[25px] rounded bg-primary px-2 text-primary-foreground">{{ i18n.t('common.accept') }}</button>
      </div>
    </form>
  `,
})
export class PaymentForm {
  readonly i18n = inject(I18nService);
  readonly row = input<Payment | null>(null);
  readonly save = input.required<(payload: PaymentWrite) => void>();
  readonly cancel = input.required<() => void>();
  private readonly model = linkedSignal(() => ({
    subscription_id: this.row()?.subscription_id ?? '',
    amount: Number(this.row()?.amount ?? 0),
    currency: this.row()?.currency ?? 'USD',
    status: (this.row()?.status ?? 'green') as TrafficStatus,
  }));
  readonly payForm = form(this.model, (path) => {
    required(path.subscription_id);
    required(path.amount);
    min(path.amount, 0);
    required(path.currency);
    maxLength(path.currency, 10);
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.payForm).then((ok) => {
      if (!ok) return;
      const value = this.model();
      this.save()({
        subscription_id: value.subscription_id.trim(),
        amount: Number(value.amount),
        currency: value.currency.trim(),
        status: value.status,
      });
    });
  }
}
