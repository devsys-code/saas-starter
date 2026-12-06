import { useState, type FormEvent } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import type { TrafficStatus } from '../../../cor/ser/auth.ts';
import { DateInput } from '../../../shr/cmp/frm/date-input.tsx';
import { FormActions } from '../../../shr/cmp/frm/form-actions.tsx';
import { Input } from '../../../shr/cmp/frm/input.tsx';
import { Select } from '../../../shr/cmp/frm/select.tsx';
import { SelectFilter } from '../../../shr/cmp/frm/select-filter.tsx';
import { fromDateInputValue, toDateInputValue } from '../../../shr/utl/format.utl.ts';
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
  const [amount, setAmount] = useState(
    initialData !== null ? String(initialData.amount) : '',
  );
  const [currency, setCurrency] = useState(initialData?.currency ?? 'USD');
  const [status, setStatus] = useState<TrafficStatus>(initialData?.status ?? 'green');
  const [paidAt, setPaidAt] = useState(() => toDateInputValue(initialData?.paid_at));
  const [subError, setSubError] = useState<string | undefined>();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!subscriptionId) {
      setSubError(t('pay.subRequired'));
      return;
    }
    setSubError(undefined);

    const parsedAmount = Number(amount);
    const parsedPaidAt = fromDateInputValue(paidAt);
    const trimmedCurrency = currency.trim();

    if (initialData) {
      const payload: UpdatePaymentDto = {
        subscription_id: subscriptionId,
        amount: parsedAmount,
        status,
        paid_at: parsedPaidAt,
      };
      if (trimmedCurrency) {
        payload.currency = trimmedCurrency;
      }
      await onSubmitUpdate(initialData.id, payload);
    } else {
      const payload: CreatePaymentDto = {
        subscription_id: subscriptionId,
        amount: parsedAmount,
        status,
      };
      if (trimmedCurrency) {
        payload.currency = trimmedCurrency;
      }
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

        <Input
          label={t('pay.currency')}
          maxLength={10}
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          placeholder="USD"
        />
      </div>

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
