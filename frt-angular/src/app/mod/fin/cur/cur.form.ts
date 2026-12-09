import { Component, inject, input, linkedSignal } from '@angular/core';
import { form, FormField, max, maxLength, min, required, submit } from '@angular/forms/signals';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { Currency, CurrencyWrite } from './cur.type';

@Component({
  selector: 'app-currency-form',
  imports: [FormField],
  template: `
    <form class="space-y-2 text-xs" (submit)="onSubmit($event)">
      <div class="grid grid-cols-2 gap-2">
        <label class="block">{{ i18n.t('cur.code') }}
          <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="curForm.code" />
        </label>
        <label class="block">{{ i18n.t('cur.symbol') }}
          <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="curForm.symbol" />
        </label>
      </div>
      <label class="block">{{ i18n.t('cur.name') }}
        <input class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="curForm.name" />
      </label>
      <div class="grid grid-cols-3 gap-2">
        <label class="block">{{ i18n.t('cur.decimals') }}
          <input type="number" class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="curForm.decimals" />
        </label>
        <label class="block">{{ i18n.t('cur.isBase') }}
          <select class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="curForm.is_base">
            <option value="false">{{ i18n.t('common.no') }}</option>
            <option value="true">{{ i18n.t('common.yes') }}</option>
          </select>
        </label>
        <label class="block">{{ i18n.t('cur.allowsSubscription') }}
          <select class="mt-1 h-[25px] w-full rounded border border-input bg-surface px-2" [formField]="curForm.allows_subscription">
            <option value="true">{{ i18n.t('common.yes') }}</option>
            <option value="false">{{ i18n.t('common.no') }}</option>
          </select>
        </label>
      </div>
      <div class="flex justify-end gap-2">
        <button type="button" class="h-[25px] rounded border border-border px-2" (click)="cancel()()">{{ i18n.t('common.cancel') }}</button>
        <button type="submit" class="h-[25px] rounded bg-primary px-2 text-primary-foreground">{{ i18n.t('common.accept') }}</button>
      </div>
    </form>
  `,
})
export class CurrencyForm {
  readonly i18n = inject(I18nService);
  readonly row = input<Currency | null>(null);
  readonly save = input.required<(payload: CurrencyWrite) => void>();
  readonly cancel = input.required<() => void>();
  private readonly model = linkedSignal(() => ({
    code: this.row()?.code ?? '',
    name: this.row()?.name ?? '',
    symbol: this.row()?.symbol ?? '',
    decimals: Number(this.row()?.decimals ?? 2),
    is_base: this.row()?.is_base ? 'true' : 'false',
    allows_subscription: this.row()?.allows_subscription === false ? 'false' : 'true',
  }));
  readonly curForm = form(this.model, (path) => {
    required(path.code);
    maxLength(path.code, 10);
    required(path.name);
    maxLength(path.name, 80);
    required(path.symbol);
    maxLength(path.symbol, 10);
    min(path.decimals, 0);
    max(path.decimals, 6);
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.curForm, async () => {
      const v = this.model();
      this.save()({
        code: v.code.trim().toUpperCase(),
        name: v.name.trim(),
        symbol: v.symbol.trim(),
        decimals: Number(v.decimals),
        is_base: v.is_base === 'true',
        allows_subscription: v.allows_subscription === 'true',
      });
    });
  }
}
