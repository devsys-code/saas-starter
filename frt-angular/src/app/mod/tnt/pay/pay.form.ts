import { Component, computed, effect, inject, input, linkedSignal, signal } from '@angular/core';
import { form, FormField, min, required, submit } from '@angular/forms/signals';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { TrafficStatus } from '../../../cor/ser/models';
import { SelectFilter } from '../../../shr/cmp/frm/select-filter';
import { CurrencyService } from '../../fin/cur/cur.service';
import type { Currency } from '../../fin/cur/cur.type';
import { ExchangeRateService } from '../../fin/fxr/fxr.service';
import type { Payment, PaymentWrite } from './pay.type';

@Component({
  selector: 'app-payment-form',
  imports: [FormField, SelectFilter],
  template: `
    <form class="space-y-2 text-xs" (submit)="onSubmit($event)">
      <label class="block">{{ i18n.t('pay.subscriptionId') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2 font-mono" [formField]="payForm.subscription_id" />
      </label>
      <div class="grid grid-cols-2 gap-2">
        <label class="block">{{ i18n.t('pay.amount') }}
          <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" type="number" step="0.01" [formField]="payForm.amount" />
        </label>
        <label class="block">{{ i18n.t('pay.exchangeRate') }}
          <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" type="number" step="0.000001" [formField]="payForm.exchange_rate" />
        </label>
      </div>
      <app-select-filter
        [label]="i18n.t('pay.currency')"
        [value]="currencyId()"
        [fetchList]="fetchCurrencies"
        [fetchById]="fetchCurrencyById"
        [getOptionLabel]="currencyLabel"
        [placeholder]="i18n.t('common.select')"
        (valueChange)="onCurrencyChange($event)"
      />
      <p class="text-[11px] text-muted-foreground">
        {{ i18n.t('pay.baseAmount') }}: <span class="font-mono font-semibold">{{ basePreview() }}</span>
      </p>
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
  private readonly currencyService = inject(CurrencyService);
  private readonly fxService = inject(ExchangeRateService);
  readonly row = input<Payment | null>(null);
  readonly save = input.required<(payload: PaymentWrite) => void>();
  readonly cancel = input.required<() => void>();

  protected readonly currencyId = linkedSignal(() => this.row()?.currency_id ?? null);
  private readonly baseCurrencyId = signal<string | null>(null);

  private readonly model = linkedSignal(() => ({
    subscription_id: this.row()?.subscription_id ?? '',
    amount: Number(this.row()?.amount ?? 0),
    exchange_rate: Number(this.row()?.exchange_rate ?? 1),
    status: (this.row()?.status ?? 'green') as TrafficStatus,
  }));

  readonly payForm = form(this.model, (path) => {
    required(path.subscription_id);
    required(path.amount);
    min(path.amount, 0);
    min(path.exchange_rate, 0.000001);
  });

  protected readonly basePreview = computed(() => {
    const v = this.model();
    return (Number(v.amount || 0) * Number(v.exchange_rate || 1)).toFixed(2);
  });

  protected readonly fetchCurrencies = (params: Record<string, string>) =>
    this.currencyService.list({ ...params, allows_subscription: 'true' });
  protected readonly fetchCurrencyById = (id: string) => this.currencyService.detail(id, true);
  protected readonly currencyLabel = (c: Currency) => `${c.code} — ${c.name}`;

  constructor() {
    this.currencyService.list({ is_base: 'true', size: '1' }).subscribe({
      next: (res) => {
        if (res.results[0]) this.baseCurrencyId.set(res.results[0].id);
      },
      error: () => undefined,
    });

    effect(() => {
      const curId = this.currencyId();
      const baseId = this.baseCurrencyId();
      if (this.row() || !curId || !baseId) return;
      this.fxService.latest(curId, baseId).subscribe({
        next: (fx) =>
          this.model.update((m) => ({ ...m, exchange_rate: Number(fx.rate) })),
        error: () => undefined,
      });
    });
  }

  protected onCurrencyChange(val: string | null): void {
    this.currencyId.set(val);
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.payForm, async () => {
      const value = this.model();
      const curId = this.currencyId();
      this.save()({
        subscription_id: value.subscription_id.trim(),
        ...(curId ? { currency_id: curId } : {}),
        amount: Number(value.amount),
        exchange_rate: Number(value.exchange_rate),
        status: value.status,
      });
    });
  }
}
