import { Component, inject, input, linkedSignal } from '@angular/core';
import { form, FormField, maxLength, min, required, submit } from '@angular/forms/signals';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { fromDateInputValue, toDateInputValue } from '../../../shr/utl/format.utl';
import type { ExchangeRate, ExchangeRateWrite } from './fxr.type';

@Component({
  selector: 'app-exchange-rate-form',
  imports: [FormField],
  template: `
    <form class="space-y-2 text-xs" (submit)="onSubmit($event)">
      <div class="grid grid-cols-2 gap-2">
        <label class="block">{{ i18n.t('fxr.fromCurrency') }}
          <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2 font-mono" [formField]="fxrForm.from_currency_id" />
        </label>
        <label class="block">{{ i18n.t('fxr.toCurrency') }}
          <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2 font-mono" [formField]="fxrForm.to_currency_id" />
        </label>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <label class="block">{{ i18n.t('fxr.rate') }}
          <input type="number" step="0.000001" class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="fxrForm.rate" />
        </label>
        <label class="block">{{ i18n.t('fxr.effectiveAt') }}
          <input type="date" class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="fxrForm.effective_at" />
        </label>
      </div>
      <label class="block">{{ i18n.t('fxr.source') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="fxrForm.source" />
      </label>
      <div class="flex justify-end gap-2">
        <button type="button" class="h-[25px] rounded border border-border px-2" (click)="cancel()()">{{ i18n.t('common.cancel') }}</button>
        <button type="submit" class="h-[25px] rounded bg-primary px-2 text-primary-foreground">{{ i18n.t('common.accept') }}</button>
      </div>
    </form>
  `,
})
export class ExchangeRateForm {
  readonly i18n = inject(I18nService);
  readonly row = input<ExchangeRate | null>(null);
  readonly save = input.required<(payload: ExchangeRateWrite) => void>();
  readonly cancel = input.required<() => void>();
  private readonly model = linkedSignal(() => ({
    from_currency_id: this.row()?.from_currency_id ?? '',
    to_currency_id: this.row()?.to_currency_id ?? '',
    rate: Number(this.row()?.rate ?? 1),
    effective_at: toDateInputValue(this.row()?.effective_at ?? new Date().toISOString()),
    source: this.row()?.source ?? '',
  }));
  readonly fxrForm = form(this.model, (path) => {
    required(path.from_currency_id);
    required(path.to_currency_id);
    required(path.rate);
    min(path.rate, 0.000001);
    required(path.effective_at);
    maxLength(path.source, 50);
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.fxrForm, async () => {
      const v = this.model();
      if (v.from_currency_id.trim() === v.to_currency_id.trim()) return;
      const trimmedSource = v.source.trim();
      this.save()({
        from_currency_id: v.from_currency_id.trim(),
        to_currency_id: v.to_currency_id.trim(),
        rate: Number(v.rate),
        effective_at: fromDateInputValue(v.effective_at) ?? new Date().toISOString(),
        source: trimmedSource || null,
      });
    });
  }
}
