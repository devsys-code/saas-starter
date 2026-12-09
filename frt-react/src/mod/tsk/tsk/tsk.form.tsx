import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import type { TrafficStatus } from '../../../cor/ser/auth.ts';
import { DateInput } from '../../../shr/cmp/frm/date-input.tsx';
import { FormActions } from '../../../shr/cmp/frm/form-actions.tsx';
import { Input } from '../../../shr/cmp/frm/input.tsx';
import { Select } from '../../../shr/cmp/frm/select.tsx';
import { SelectFilter } from '../../../shr/cmp/frm/select-filter.tsx';
import { Textarea } from '../../../shr/cmp/frm/textarea.tsx';
import { fromDateInputValue, toDateInputValue } from '../../../shr/utl/format.utl.ts';
import { currencyService } from '../../fin/cur/cur.service.ts';
import { exchangeRateService } from '../../fin/fxr/fxr.service.ts';
import { tenantService } from '../../tnt/tnt/tnt.service.ts';
import type { Tenant } from '../../tnt/tnt/tnt.type.ts';
import { userService } from '../../usr/usr/usr.service.ts';
import type { UserRecord } from '../../usr/usr/usr.type.ts';
import { useAuth } from '../../uth/uth.context.tsx';
import type { CreateTaskDto, Task, UpdateTaskDto } from './tsk.type.ts';

export interface TaskFormProps {
  initialData: Task | null;
  onSubmitCreate: (payload: CreateTaskDto) => Promise<void>;
  onSubmitUpdate: (id: string, payload: UpdateTaskDto) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export const TaskForm = ({
  initialData,
  onSubmitCreate,
  onSubmitUpdate,
  onCancel,
  isSubmitting,
}: TaskFormProps) => {
  const { t } = useI18n();
  const { user: authUser } = useAuth();
  const isTenantRole = authUser?.role === 'tenant';

  const [tenantId, setTenantId] = useState<string | null>(initialData?.tenant_id ?? null);
  const [userId, setUserId] = useState<string | null>(initialData?.user_id ?? null);
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [price, setPrice] = useState(
    initialData !== null ? String(initialData.price) : '0',
  );
  const [localInfo, setLocalInfo] = useState<{ symbol: string; rate: number } | null>(null);
  const [status, setStatus] = useState<TrafficStatus>(initialData?.status ?? 'yellow');
  const [dueDate, setDueDate] = useState(() => toDateInputValue(initialData?.due_date));
  const [tenantError, setTenantError] = useState<string | undefined>();
  const effectiveTenantId = initialData?.tenant_id ?? tenantId ?? authUser?.tenant_id ?? null;

  useEffect(() => {
    if (!isTenantRole || !effectiveTenantId) return;
    const controller = new AbortController();
    void (async () => {
      try {
        const tenant = await tenantService.detail(effectiveTenantId, true, controller.signal);
        if (tenant.reference_currency_id === tenant.currency_id) {
          setLocalInfo(null);
          return;
        }
        const [fx, localCur] = await Promise.all([
          exchangeRateService.latest(
            tenant.reference_currency_id,
            tenant.currency_id,
            undefined,
            controller.signal,
          ),
          currencyService.detail(tenant.currency_id, true, controller.signal),
        ]);
        setLocalInfo({ symbol: localCur.symbol, rate: Number(fx.rate) });
      } catch {
        setLocalInfo(null);
      }
    })();
    return () => controller.abort();
  }, [isTenantRole, effectiveTenantId]);

  const activeLocalInfo = isTenantRole && effectiveTenantId ? localInfo : null;
  const fetchTenantUsers = useCallback(
    (params: Record<string, unknown>, signal?: AbortSignal) =>
      userService.list(
        effectiveTenantId ? { ...params, tenant_id: effectiveTenantId } : params,
        signal,
      ),
    [effectiveTenantId],
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!initialData && isTenantRole && !tenantId) {
      setTenantError(t('sub.tenantRequired'));
      return;
    }
    setTenantError(undefined);

    const trimmedDesc = description.trim();
    const parsedDue = fromDateInputValue(dueDate);
    const parsedPrice = Number(price || '0');

    if (initialData) {
      const payload: UpdateTaskDto = {
        user_id: userId,
        title: title.trim(),
        description: trimmedDesc ? trimmedDesc : null,
        price: parsedPrice,
        status,
        due_date: parsedDue,
      };
      await onSubmitUpdate(initialData.id, payload);
    } else {
      const payload: CreateTaskDto = {
        user_id: userId,
        title: title.trim(),
        description: trimmedDesc ? trimmedDesc : null,
        price: parsedPrice,
        status,
        due_date: parsedDue,
      };
      if (isTenantRole && tenantId) {
        payload.tenant_id = tenantId;
      }
      await onSubmitCreate(payload);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      {!initialData && isTenantRole ? (
        <SelectFilter<Tenant>
          label={t('tnt.entity')}
          required
          value={tenantId}
          onChange={(val) => {
            setTenantId(val);
            setUserId(null);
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
      ) : null}

      <Input
        label={t('tsk.titleCol')}
        required
        maxLength={150}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Configurar base de datos"
      />

      <Textarea
        label={t('tsk.description')}
        rows={2}
        maxLength={2000}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder={t('tsk.descriptionPlaceholder')}
      />

      <SelectFilter<UserRecord>
        label={t('tsk.assignedUser')}
        value={userId}
        onChange={(val) => setUserId(val)}
        fetchList={fetchTenantUsers}
        fetchById={(id, signal) => userService.detail(id, true, signal)}
        getOptionLabel={(u) => u.email}
        getOptionDescription={(u) => u.role}
        placeholder={t('tsk.unassigned')}
        searchPlaceholder={t('tsk.searchUser')}
        clearable
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Input
          label={t('tsk.price')}
          type="number"
          min={0}
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="0.00"
        />

        <Select
          label={t('common.status')}
          value={status}
          onChange={(val) => setStatus(val as TrafficStatus)}
          options={[
            { value: 'yellow', label: t('tsk.statusYellow') },
            { value: 'green', label: t('tsk.statusGreen') },
            { value: 'red', label: t('tsk.statusRed') },
          ]}
        />

        <DateInput
          label={t('tsk.dueDate')}
          value={dueDate}
          onChange={setDueDate}
          clearable
        />
      </div>

      {activeLocalInfo ? (
        <p className="text-[11px] text-muted-foreground">
          {t('tsk.localEquivalent')}:{' '}
          <span className="font-mono font-semibold">
            {activeLocalInfo.symbol} {(Number(price || '0') * activeLocalInfo.rate).toFixed(2)}
          </span>
        </p>
      ) : null}

      <FormActions onCancel={onCancel} isSubmitting={isSubmitting} />
    </form>
  );
};
