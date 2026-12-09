import { useState, type FormEvent } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import type { UserRole } from '../../../cor/ser/auth.ts';
import { FormActions } from '../../../shr/cmp/frm/form-actions.tsx';
import { Input } from '../../../shr/cmp/frm/input.tsx';
import { PasswordInput } from '../../../shr/cmp/frm/password-input.tsx';
import { Select } from '../../../shr/cmp/frm/select.tsx';
import { SelectFilter } from '../../../shr/cmp/frm/select-filter.tsx';
import { tenantService } from '../../tnt/tnt/tnt.service.ts';
import type { Tenant } from '../../tnt/tnt/tnt.type.ts';
import { useAuth } from '../../uth/uth.context.tsx';
import type { CreatePersonDto, Person, UpdatePersonDto } from './per.type.ts';

export interface PersonFormProps {
  initialData: Person | null;
  onSubmitCreate: (payload: CreatePersonDto) => Promise<void>;
  onSubmitUpdate: (id: string, payload: UpdatePersonDto) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export const PersonForm = ({
  initialData,
  onSubmitCreate,
  onSubmitUpdate,
  onCancel,
  isSubmitting,
}: PersonFormProps) => {
  const { t } = useI18n();
  const { user: authUser } = useAuth();
  const isTenantRole = authUser?.role === 'tenant';

  const [tenantId, setTenantId] = useState<string | null>(initialData?.tenant_id ?? null);
  const [firstName, setFirstName] = useState(initialData?.first_name ?? '');
  const [lastName, setLastName] = useState(initialData?.last_name ?? '');
  const [phone, setPhone] = useState(initialData?.phone ?? '');
  const [email, setEmail] = useState(initialData?.email ?? '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(initialData?.role ?? 'member');
  const [tenantError, setTenantError] = useState<string | undefined>();

  const roleOptions: { value: UserRole; label: string }[] = [
    ...(isTenantRole ? [{ value: 'tenant' as const, label: 'tenant' }] : []),
    { value: 'admin', label: 'admin' },
    { value: 'member', label: 'member' },
    { value: 'viewer', label: 'viewer' },
  ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!initialData && isTenantRole && !tenantId) {
      setTenantError(t('sub.tenantRequired'));
      return;
    }
    setTenantError(undefined);

    const trimmedPhone = phone.trim();

    if (initialData) {
      const payload: UpdatePersonDto = {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: trimmedPhone ? trimmedPhone : null,
        email: email.trim(),
        role,
        ...(password ? { password } : {}),
      };
      await onSubmitUpdate(initialData.id, payload);
    } else {
      const payload: CreatePersonDto = {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: trimmedPhone ? trimmedPhone : null,
        email: email.trim(),
        password,
        role,
        ...(isTenantRole && tenantId ? { tenant_id: tenantId } : {}),
      };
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

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Input
          label={t('per.firstName')}
          required
          maxLength={80}
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          placeholder="Ana"
        />
        <Input
          label={t('per.lastName')}
          required
          maxLength={80}
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          placeholder="García"
        />
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Input
          label={t('per.phone')}
          maxLength={30}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+591 70000000"
        />
        <Select
          label={t('auth.role')}
          value={role}
          onChange={(val) => setRole(val as UserRole)}
          options={roleOptions}
        />
      </div>

      <Input
        label={t('usr.email')}
        type="email"
        required
        maxLength={150}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="ana@empresa.com"
      />

      <PasswordInput
        label={initialData ? t('usr.newPasswordOptional') : t('auth.passwordLabel')}
        required={!initialData}
        minLength={6}
        maxLength={128}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="••••••••"
        hint={initialData ? t('usr.passwordKeepHint') : undefined}
      />

      <FormActions onCancel={onCancel} isSubmitting={isSubmitting} />
    </form>
  );
};
