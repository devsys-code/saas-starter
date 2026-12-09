import { Component, inject, input, linkedSignal, signal } from '@angular/core';
import { form, FormField, maxLength, min, required, submit } from '@angular/forms/signals';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { TrafficStatus } from '../../../cor/ser/models';
import { SelectFilter } from '../../../shr/cmp/frm/select-filter';
import { CurrencyService } from '../../fin/cur/cur.service';
import type { Currency } from '../../fin/cur/cur.type';
import type { Subscription, SubscriptionWrite } from './sub.type';

@Component({
  selector: 'app-subscription-form',
  imports: [FormField, SelectFilter],
  template: `
    <form class="space-y-2 text-xs" (submit)="onSubmit($event)">
      <label class="block">{{ i18n.t('auth.tenantId') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="subForm.tenant_id" />
      </label>
      <div class="grid grid-cols-2 gap-2">
        <label class="block">{{ i18n.t('sub.planName') }}
          <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="subForm.plan_name" />
        </label>
        <label class="block">{{ i18n.t('sub.amount') }}
          <input type="number" step="0.01" class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="subForm.amount" />
        </label>
      </div>
      <app-select-filter
        [label]="i18n.t('sub.currency')"
        [value]="currencyId()"
        [fetchList]="fetchCurrencies"
        [fetchById]="fetchCurrencyById"
        [getOptionLabel]="currencyLabel"
        [placeholder]="i18n.t('common.select')"
        (valueChange)="currencyId.set($event)"
      />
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
  private readonly currencyService = inject(CurrencyService);
  readonly row = input<Subscription | null>(null);
  readonly save = input.required<(payload: SubscriptionWrite) => void>();
  readonly cancel = input.required<() => void>();
  protected readonly currencyId = linkedSignal(() => this.row()?.currency_id ?? null);
  protected readonly selectedId = signal<string | null>(null);
  private readonly model = linkedSignal(() => ({
    tenant_id: this.row()?.tenant_id ?? '',
    plan_name: this.row()?.plan_name ?? '',
    amount: Number(this.row()?.amount ?? 0),
    status: (this.row()?.status ?? 'green') as TrafficStatus,
  }));
  readonly subForm = form(this.model, (path) => {
    required(path.tenant_id);
    required(path.plan_name);
    maxLength(path.plan_name, 50);
    min(path.amount, 0);
  });

  protected readonly fetchCurrencies = (params: Record<string, string>) =>
    this.currencyService.list({ ...params, allows_subscription: 'true' });
  protected readonly fetchCurrencyById = (id: string) => this.currencyService.detail(id, true);
  protected readonly currencyLabel = (c: Currency) => `${c.code} — ${c.name}`;

  onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.subForm, async () => {
      const value = this.model();
      const curId = this.currencyId();
      this.save()({
        tenant_id: value.tenant_id.trim(),
        ...(curId ? { currency_id: curId } : {}),
        plan_name: value.plan_name.trim(),
        amount: Number(value.amount),
        status: value.status,
      });
    });
  }
}
