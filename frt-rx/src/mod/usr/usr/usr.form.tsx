import { useState, type FormEvent } from 'react';
import { useI18n } from '../../../cor/i18n-context.ts';
import { Field } from '../../../utl/frm/field.tsx';
import { FormActions } from '../../../utl/frm/form-actions.tsx';
import { Input } from '../../../utl/frm/input.tsx';
import { Select } from '../../../utl/frm/select.tsx';
import { Alert } from '../../../utl/uix/alert.tsx';
import { validateUserFormPayload } from './usr.form.util.ts';
import { USER_ROLE, type User, type UserRole } from './usr.type.ts';

export interface UserFormProps {
  initial?: User | null;
  submitting: boolean;
  serverError: string | null;
  onSubmit: (payload: Partial<User>) => void;
  onCancel: () => void;
}

export function UserForm({
  initial,
  submitting,
  serverError,
  onSubmit,
  onCancel,
}: UserFormProps) {
  const { t } = useI18n();
  const [email, setEmail] = useState(initial?.email ?? '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(initial?.role ?? USER_ROLE.MEMBER);
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);

  const roleOptions = [
    { value: USER_ROLE.TENANT, label: t('user.role.tenant') },
    { value: USER_ROLE.ADMIN, label: t('user.role.admin') },
    { value: USER_ROLE.MEMBER, label: t('user.role.member') },
    { value: USER_ROLE.VIEWER, label: t('user.role.viewer') },
  ];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setEmailError(undefined);
    setPasswordError(undefined);

    const result = validateUserFormPayload({ email, password, role }, initial);
    if (!result.ok) {
      if (result.field === 'email') {
        setEmailError(t(result.errorKey));
      } else {
        setPasswordError(t(result.errorKey));
      }
      return;
    }

    onSubmit(result.payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
      {serverError && <Alert variant="danger">{serverError}</Alert>}

      <Field label={t('user.field.email')} htmlFor="user-email" required error={emailError}>
        <Input
          id="user-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          maxLength={150}
          hasError={Boolean(emailError)}
          required
        />
      </Field>

      <Field
        label={t('user.field.password')}
        htmlFor="user-password"
        required={!initial}
        error={passwordError}
        hint={initial ? t('user.passwordOptionalHint') : undefined}
      >
        <Input
          id="user-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          maxLength={255}
          hasError={Boolean(passwordError)}
          required={!initial}
        />
      </Field>

      <Field label={t('user.field.role')} htmlFor="user-role">
        <Select
          id="user-role"
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
          options={roleOptions}
        />
      </Field>

      <FormActions
        onCancel={onCancel}
        cancelLabel={t('common.cancel')}
        submitLabel={submitting ? t('common.saving') : t('common.save')}
        submitting={submitting}
      />
    </form>
  );
}
