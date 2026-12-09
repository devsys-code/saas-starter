import { useCallback, useState, type FormEvent } from 'react';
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
import { tenantService } from '../tnt/tnt.service.ts';
import type { Tenant } from '../tnt/tnt.type.ts';
import type {
  CreateSubscriptionDto,
  Subscription,
  UpdateSubscriptionDto,
} from './sub.type.ts';

export interface SubscriptionFormProps {
  initialData: Subscription | null;
  onSubmitCreate: (payload: CreateSubscriptionDto) => Promise<void>;
  onSubmitUpdate: (id: string, payload: UpdateSubscriptionDto) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export const SubscriptionForm = ({
  initialData,
  onSubmitCreate,
  onSubmitUpdate,
  onCancel,
  isSubmitting,
}: SubscriptionFormProps) => {
  const { t } = useI18n();
  const [tenantId, setTenantId] = useState<string | null>(initialData?.tenant_id ?? null);
  const [currencyId, setCurrencyId] = useState<string | null>(initialData?.currency_id ?? null);
  const [planName, setPlanName] = useState(initialData?.plan_name ?? '');
  const [amount, setAmount] = useState(
    initialData !== null ? String(initialData.amount) : '0',
  );
  const [status, setStatus] = useState<TrafficStatus>(initialData?.status ?? 'green');
  const [startDate, setStartDate] = useState(() => toDateInputValue(initialData?.start_date));
  const [endDate, setEndDate] = useState(() => toDateInputValue(initialData?.end_date));
  const [tenantError, setTenantError] = useState<string | undefined>();

  const fetchSubscriptionCurrencies = useCallback(
    (params: Record<string, unknown>, signal?: AbortSignal) =>
      currencyService.list({ ...params, allows_subscription: true }, signal),
    [],
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!tenantId) {
      setTenantError(t('sub.tenantRequired'));
      return;
    }
    setTenantError(undefined);

    const parsedStart = fromDateInputValue(startDate);
    const parsedEnd = fromDateInputValue(endDate);
    const parsedAmount = Number(amount || '0');

    if (initialData) {
      const payload: UpdateSubscriptionDto = {
        tenant_id: tenantId,
        ...(currencyId ? { currency_id: currencyId } : {}),
        plan_name: planName.trim(),
        amount: parsedAmount,
        status,
        end_date: parsedEnd,
      };
      if (parsedStart) {
        payload.start_date = parsedStart;
      }
      await onSubmitUpdate(initialData.id, payload);
    } else {
      const payload: CreateSubscriptionDto = {
        tenant_id: tenantId,
        ...(currencyId ? { currency_id: currencyId } : {}),
        plan_name: planName.trim(),
        amount: parsedAmount,
        status,
      };
      if (parsedStart) {
        payload.start_date = parsedStart;
      }
      if (parsedEnd !== null) {
        payload.end_date = parsedEnd;
      }
      await onSubmitCreate(payload);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <SelectFilter<Tenant>
        label={t('tnt.entity')}
        required
        value={tenantId}
        onChange={(val) => {
          setTenantId(val);
          if (val) setTenantError(undefined);
        }}
        fetchList={tenantService.list}
        fetchById={(id, signal) => tenantService.detail(id, true, signal)}
        getOptionLabel={(item) => item.name}
        getOptionDescription={(item) => item.slug}
        placeholder={t('sub.selectTenant')}
        searchPlaceholder={t('sub.searchTenant')}
        error={tenantError}
      />

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Input
          label={t('sub.planName')}
          required
          maxLength={50}
          value={planName}
          onChange={(e) => setPlanName(e.target.value)}
          placeholder="pro"
        />
        <Input
          label={t('sub.amount')}
          type="number"
          min={0}
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="29.99"
        />
        <SelectFilter<Currency>
          label={t('sub.currency')}
          value={currencyId}
          onChange={setCurrencyId}
          fetchList={fetchSubscriptionCurrencies}
          fetchById={(id, signal) => currencyService.detail(id, true, signal)}
          getOptionLabel={(c) => `${c.code} — ${c.name}`}
          placeholder={t('common.select')}
        />
      </div>

      <Select
        label={t('common.status')}
        value={status}
        onChange={(val) => setStatus(val as TrafficStatus)}
        options={[
          { value: 'green', label: t('sub.statusGreen') },
          { value: 'yellow', label: t('sub.statusYellow') },
          { value: 'red', label: t('sub.statusRed') },
        ]}
        hint={t('sub.statusHint')}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <DateInput
          label={t('sub.startDate')}
          value={startDate}
          onChange={setStartDate}
        />

        <DateInput
          label={t('sub.endDate')}
          value={endDate}
          onChange={setEndDate}
          clearable
        />
      </div>

      <FormActions onCancel={onCancel} isSubmitting={isSubmitting} />
    </form>
  );
};
