import { useState, type FormEvent } from 'react';
import { useAuthSession } from '../../../cor/auth.ts';
import { useI18n } from '../../../cor/i18n-context.ts';
import { Field } from '../../../utl/frm/field.tsx';
import { FormActions } from '../../../utl/frm/form-actions.tsx';
import { Input } from '../../../utl/frm/input.tsx';
import { Select } from '../../../utl/frm/select.tsx';
import { Alert } from '../../../utl/uix/alert.tsx';
import { USER_ROLE, type UserRole } from '../usr/usr.type.ts';
import { validatePersonFormPayload } from './per.form.util.ts';
import type { Person, PersonFormPayload } from './per.type.ts';

export interface PersonFormProps {
  initial?: Person | null;
  submitting: boolean;
  serverError: string | null;
  onSubmit: (payload: PersonFormPayload) => void;
  onCancel: () => void;
}

export function PersonForm({
  initial,
  submitting,
  serverError,
  onSubmit,
  onCancel,
}: PersonFormProps) {
  const { t } = useI18n();
  const session = useAuthSession();
  const canEditUserFields = !initial || session?.user.role === 'tenant' || session?.user.role === 'admin';

  const [email, setEmail] = useState(initial?.user_email ?? '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(initial?.user_role ?? USER_ROLE.MEMBER);
  const [firstName, setFirstName] = useState(initial?.first_name ?? '');
  const [lastName, setLastName] = useState(initial?.last_name ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);
  const [firstError, setFirstError] = useState<string | undefined>(undefined);
  const [lastError, setLastError] = useState<string | undefined>(undefined);
  const [phoneError, setPhoneError] = useState<string | undefined>(undefined);

  const roleOptions = [
    { value: USER_ROLE.ADMIN, label: 'admin' },
    { value: USER_ROLE.MEMBER, label: 'member' },
    { value: USER_ROLE.VIEWER, label: 'viewer' },
    ...(session?.user.role === 'tenant' ? [{ value: USER_ROLE.TENANT, label: 'tenant' }] : []),
  ];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setEmailError(undefined);
    setPasswordError(undefined);
    setFirstError(undefined);
    setLastError(undefined);
    setPhoneError(undefined);

    const result = validatePersonFormPayload(
      { email, password, role, first_name: firstName, last_name: lastName, phone },
      initial,
      canEditUserFields,
    );
    if (!result.ok) {
      if (result.field === 'email') setEmailError(t(result.errorKey));
      else if (result.field === 'password') setPasswordError(t(result.errorKey));
      else if (result.field === 'first_name') setFirstError(t(result.errorKey));
      else if (result.field === 'last_name') setLastError(t(result.errorKey));
      else setPhoneError(t(result.errorKey));
      return;
    }

    onSubmit(result.payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
      {serverError && <Alert variant="danger">{serverError}</Alert>}

      {canEditUserFields && (
        <>
          <Field label={t('user.field.email')} htmlFor="person-email" required={!initial} error={emailError}>
            <Input
              id="person-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              hasError={Boolean(emailError)}
              required={!initial}
            />
          </Field>

          <Field label={t('user.field.role')} htmlFor="person-role" required={!initial}>
            <Select
              id="person-role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              options={roleOptions}
            />
          </Field>

          <Field
            label={t('user.field.password')}
            htmlFor="person-password"
            required={!initial}
            error={passwordError}
          >
            <Input
              id="person-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={initial ? '••••••••' : ''}
              hasError={Boolean(passwordError)}
              required={!initial}
            />
          </Field>
        </>
      )}

      <Field label={t('person.field.firstName')} htmlFor="person-first-name" required error={firstError}>
        <Input
          id="person-first-name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          maxLength={80}
          hasError={Boolean(firstError)}
          required
        />
      </Field>

      <Field label={t('person.field.lastName')} htmlFor="person-last-name" required error={lastError}>
        <Input
          id="person-last-name"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          maxLength={80}
          hasError={Boolean(lastError)}
          required
        />
      </Field>

      <Field label={t('person.field.phone')} htmlFor="person-phone" error={phoneError}>
        <Input
          id="person-phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          maxLength={30}
          hasError={Boolean(phoneError)}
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
