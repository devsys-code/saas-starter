import { useCallback, useState, type FormEvent } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import type { TrafficStatus } from '../../../cor/ser/auth.ts';
import { DateInput } from '../../../shr/cmp/frm/date-input.tsx';
import { FormActions } from '../../../shr/cmp/frm/form-actions.tsx';
import { Input } from '../../../shr/cmp/frm/input.tsx';
import { Select } from '../../../shr/cmp/frm/select.tsx';
import { SelectFilter } from '../../../shr/cmp/frm/select-filter.tsx';
import { Textarea } from '../../../shr/cmp/frm/textarea.tsx';
import { fromDateInputValue, toDateInputValue } from '../../../shr/utl/format.utl.ts';
import { tenantService } from '../../tnt/tnt/tnt.service.ts';
import type { Tenant } from '../../tnt/tnt/tnt.type.ts';
import { personService } from '../../usr/per/per.service.ts';
import type { Person } from '../../usr/per/per.type.ts';
import { userService } from '../../usr/usr/usr.service.ts';
import { useAuth } from '../../uth/uth.context.tsx';
import { formatTaskPrice } from './tsk.service.ts';
import type { CreateTaskDto, Task, TaskPricingMap, UpdateTaskDto } from './tsk.type.ts';

export interface TaskFormProps {
  initialData: Task | null;
  onSubmitCreate: (payload: CreateTaskDto) => Promise<void>;
  onSubmitUpdate: (id: string, payload: UpdateTaskDto) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
  pricingMap?: TaskPricingMap;
}

export const TaskForm = ({
  initialData,
  onSubmitCreate,
  onSubmitUpdate,
  onCancel,
  isSubmitting,
  pricingMap = {},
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
  const [status, setStatus] = useState<TrafficStatus>(initialData?.status ?? 'yellow');
  const [dueDate, setDueDate] = useState(() => toDateInputValue(initialData?.due_date));
  const [tenantError, setTenantError] = useState<string | undefined>();
  const effectiveTenantId = initialData?.tenant_id ?? tenantId ?? authUser?.tenant_id ?? null;
  const pricingInfo = effectiveTenantId ? pricingMap[effectiveTenantId] : undefined;
  const formattedPrice = formatTaskPrice(price, pricingInfo);
  const fetchTenantUsers = useCallback(
    async (params: Record<string, unknown>, signal?: AbortSignal) => {
      const res = await personService.list(params, signal);
      const filtered = effectiveTenantId
        ? res.results.filter((p) => p.tenant_id === effectiveTenantId)
        : res.results;
      return {
        ...res,
        results: filtered.map((p) => ({ ...p, id: p.user_id })),
      };
    },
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

      <SelectFilter<Person>
        label={t('tsk.assignedUser')}
        value={userId}
        onChange={(val) => setUserId(val)}
        fetchList={fetchTenantUsers}
        fetchById={async (id, signal) => {
          const u = await userService.detail(id, true, signal);
          return {
            id: u.id,
            user_id: u.id,
            tenant_id: u.tenant_id,
            email: u.email,
            role: u.role,
            first_name: u.email,
            last_name: '',
            phone: null,
            is_active: u.is_active,
            created_at: u.created_at,
            updated_at: u.updated_at,
            deleted_at: u.deleted_at,
          };
        }}
        getOptionLabel={(p) => (p.last_name ? `${p.first_name} ${p.last_name}` : p.first_name)}
        getOptionDescription={(p) => p.email ?? p.role ?? ''}
        placeholder={t('tsk.unassigned')}
        searchPlaceholder={t('tsk.searchUser')}
        clearable
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Input
          label={pricingInfo ? `${t('tsk.price')} (${pricingInfo.refCode})` : t('tsk.price')}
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

      {formattedPrice.converted ? (
        <p className="text-[11px] text-muted-foreground">
          {t('tsk.localEquivalent')}:{' '}
          <span className="font-mono font-semibold">{formattedPrice.converted}</span>
        </p>
      ) : null}

      <FormActions onCancel={onCancel} isSubmitting={isSubmitting} />
    </form>
  );
};
