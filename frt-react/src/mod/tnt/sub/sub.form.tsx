import { useState, type FormEvent } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import type { TrafficStatus } from '../../../cor/ser/auth.ts';
import { DateInput } from '../../../shr/cmp/frm/date-input.tsx';
import { FormActions } from '../../../shr/cmp/frm/form-actions.tsx';
import { Input } from '../../../shr/cmp/frm/input.tsx';
import { Select } from '../../../shr/cmp/frm/select.tsx';
import { SelectFilter } from '../../../shr/cmp/frm/select-filter.tsx';
import { fromDateInputValue, toDateInputValue } from '../../../shr/utl/format.utl.ts';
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
  const [planName, setPlanName] = useState(initialData?.plan_name ?? '');
  const [status, setStatus] = useState<TrafficStatus>(initialData?.status ?? 'green');
  const [startDate, setStartDate] = useState(() => toDateInputValue(initialData?.start_date));
  const [endDate, setEndDate] = useState(() => toDateInputValue(initialData?.end_date));
  const [tenantError, setTenantError] = useState<string | undefined>();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!tenantId) {
      setTenantError(t('sub.tenantRequired'));
      return;
    }
    setTenantError(undefined);

    const parsedStart = fromDateInputValue(startDate);
    const parsedEnd = fromDateInputValue(endDate);

    if (initialData) {
      const payload: UpdateSubscriptionDto = {
        tenant_id: tenantId,
        plan_name: planName.trim(),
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
        plan_name: planName.trim(),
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

      <Input
        label={t('sub.planName')}
        required
        maxLength={50}
        value={planName}
        onChange={(e) => setPlanName(e.target.value)}
        placeholder="pro"
      />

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
