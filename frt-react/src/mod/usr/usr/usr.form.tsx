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
import type { CreateUserDto, UpdateUserDto, UserRecord } from './usr.type.ts';

const ROLE_OPTIONS = [
  { value: 'tenant', label: 'Tenant' },
  { value: 'admin', label: 'Admin' },
  { value: 'member', label: 'Member' },
  { value: 'viewer', label: 'Viewer' },
];

export interface UserFormProps {
  initialData: UserRecord | null;
  onSubmitCreate: (payload: CreateUserDto) => Promise<void>;
  onSubmitUpdate: (id: string, payload: UpdateUserDto) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export const UserForm = ({
  initialData,
  onSubmitCreate,
  onSubmitUpdate,
  onCancel,
  isSubmitting,
}: UserFormProps) => {
  const { t } = useI18n();
  const { user: authUser } = useAuth();
  const isTenantRole = authUser?.role === 'tenant';

  const [tenantId, setTenantId] = useState<string | null>(initialData?.tenant_id ?? null);
  const [email, setEmail] = useState(initialData?.email ?? '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(initialData?.role ?? 'member');
  const [tenantError, setTenantError] = useState<string | undefined>();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!initialData && isTenantRole && !tenantId) {
      setTenantError(t('sub.tenantRequired'));
      return;
    }
    setTenantError(undefined);

    if (initialData) {
      const payload: UpdateUserDto = {
        email: email.trim(),
        role,
      };
      if (password.trim()) {
        payload.password = password;
      }
      await onSubmitUpdate(initialData.id, payload);
    } else {
      const payload: CreateUserDto = {
        email: email.trim(),
        password,
        role,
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
        label={t('auth.emailLabel')}
        type="email"
        required
        maxLength={150}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="ana@acme.com"
      />

      <PasswordInput
        label={initialData ? t('usr.newPasswordOptional') : t('auth.passwordLabel')}
        required={!initialData}
        minLength={8}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder={t('auth.min8Chars')}
        hint={
          initialData
            ? t('usr.passwordKeepHint')
            : t('auth.min8Chars')
        }
      />

      <Select
        label={t('auth.role')}
        value={role}
        onChange={(val) => setRole(val as UserRole)}
        options={ROLE_OPTIONS}
      />

      <FormActions onCancel={onCancel} isSubmitting={isSubmitting} />
    </form>
  );
};
