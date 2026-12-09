import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import type { TrafficStatus } from '../../../cor/ser/auth.ts';
import { DateInput } from '../../../shr/cmp/frm/date-input.tsx';
import { FormActions } from '../../../shr/cmp/frm/form-actions.tsx';
import { Input } from '../../../shr/cmp/frm/input.tsx';
import { Select } from '../../../shr/cmp/frm/select.tsx';
import { SelectFilter } from '../../../shr/cmp/frm/select-filter.tsx';
import { fromDateInputValue, toDateInputValue } from '../../../shr/utl/format.utl.ts';
import { currencyService } from '../../fin/cur/cur.service.ts';
import type { Currency } from '../../fin/cur/cur.type.ts';
import { exchangeRateService } from '../../fin/fxr/fxr.service.ts';
import { subscriptionService } from '../sub/sub.service.ts';
import type { Subscription } from '../sub/sub.type.ts';
import type { CreatePaymentDto, Payment, UpdatePaymentDto } from './pay.type.ts';

export interface PaymentFormProps {
  initialData: Payment | null;
  onSubmitCreate: (payload: CreatePaymentDto) => Promise<void>;
  onSubmitUpdate: (id: string, payload: UpdatePaymentDto) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export const PaymentForm = ({
  initialData,
  onSubmitCreate,
  onSubmitUpdate,
  onCancel,
  isSubmitting,
}: PaymentFormProps) => {
  const { t } = useI18n();
  const [subscriptionId, setSubscriptionId] = useState<string | null>(
    initialData?.subscription_id ?? null,
  );
  const [currencyId, setCurrencyId] = useState<string | null>(
    initialData?.currency_id ?? null,
  );
  const [baseCurrencyId, setBaseCurrencyId] = useState<string | null>(null);
  const [amount, setAmount] = useState(
    initialData !== null ? String(initialData.amount) : '',
  );
  const [exchangeRate, setExchangeRate] = useState(
    initialData !== null ? String(initialData.exchange_rate) : '1',
  );
  const [status, setStatus] = useState<TrafficStatus>(initialData?.status ?? 'green');
  const [paidAt, setPaidAt] = useState(() => toDateInputValue(initialData?.paid_at));
  const [subError, setSubError] = useState<string | undefined>();

  const fetchSubscriptionCurrencies = useCallback(
    (params: Record<string, unknown>, signal?: AbortSignal) =>
      currencyService.list({ ...params, allows_subscription: true }, signal),
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    void currencyService
      .list({ is_base: true, size: 1 }, controller.signal)
      .then((res) => {
        if (res.results[0]) setBaseCurrencyId(res.results[0].id);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (initialData || !currencyId || !baseCurrencyId) return;
    const controller = new AbortController();
    const at = fromDateInputValue(paidAt) ?? undefined;
    void exchangeRateService
      .latest(currencyId, baseCurrencyId, at, controller.signal)
      .then((fx) => setExchangeRate(String(fx.rate)))
      .catch(() => undefined);
    return () => controller.abort();
  }, [initialData, currencyId, baseCurrencyId, paidAt]);

  const parsedAmount = Number(amount || '0');
  const parsedRate = Number(exchangeRate || '1');
  const basePreview = Number.isFinite(parsedAmount * parsedRate)
    ? (parsedAmount * parsedRate).toFixed(2)
    : '0.00';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!subscriptionId) {
      setSubError(t('pay.subRequired'));
      return;
    }
    setSubError(undefined);

    const parsedPaidAt = fromDateInputValue(paidAt);

    if (initialData) {
      const payload: UpdatePaymentDto = {
        subscription_id: subscriptionId,
        ...(currencyId ? { currency_id: currencyId } : {}),
        amount: parsedAmount,
        exchange_rate: parsedRate,
        status,
        paid_at: parsedPaidAt,
      };
      await onSubmitUpdate(initialData.id, payload);
    } else {
      const payload: CreatePaymentDto = {
        subscription_id: subscriptionId,
        ...(currencyId ? { currency_id: currencyId } : {}),
        amount: parsedAmount,
        ...(parsedRate > 0 ? { exchange_rate: parsedRate } : {}),
        status,
      };
      if (parsedPaidAt !== null) {
        payload.paid_at = parsedPaidAt;
      }
      await onSubmitCreate(payload);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <SelectFilter<Subscription>
        label={t('pay.subscription')}
        required
        value={subscriptionId}
        onChange={(val) => {
          setSubscriptionId(val);
          if (val) setSubError(undefined);
        }}
        fetchList={subscriptionService.list}
        fetchById={(id, signal) => subscriptionService.detail(id, true, signal)}
        getOptionLabel={(s) => s.plan_name}
        getOptionDescription={(s) => s.tenant_id}
        placeholder={t('pay.selectSub')}
        searchPlaceholder={t('pay.searchSub')}
        error={subError}
      />

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Input
          label={t('pay.amount')}
          type="number"
          required
          min={0}
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="29.99"
        />

        <SelectFilter<Currency>
          label={t('pay.currency')}
          value={currencyId}
          onChange={setCurrencyId}
          fetchList={fetchSubscriptionCurrencies}
          fetchById={(id, signal) => currencyService.detail(id, true, signal)}
          getOptionLabel={(c) => `${c.code} — ${c.name}`}
          placeholder={t('common.select')}
        />

        <Input
          label={t('pay.exchangeRate')}
          type="number"
          min="0.000001"
          step="0.000001"
          value={exchangeRate}
          onChange={(e) => setExchangeRate(e.target.value)}
        />
      </div>

      <p className="text-[11px] text-muted-foreground">
        {t('pay.baseAmount')}: <span className="font-mono font-semibold">{basePreview}</span>
      </p>

      <Select
        label={t('common.status')}
        value={status}
        onChange={(val) => setStatus(val as TrafficStatus)}
        options={[
          { value: 'green', label: t('pay.statusGreen') },
          { value: 'yellow', label: t('pay.statusYellow') },
          { value: 'red', label: t('pay.statusRed') },
        ]}
        hint={t('pay.statusHint')}
      />

      <DateInput
        label={t('pay.paidAt')}
        value={paidAt}
        onChange={setPaidAt}
        clearable
      />

      <FormActions onCancel={onCancel} isSubmitting={isSubmitting} />
    </form>
  );
};
