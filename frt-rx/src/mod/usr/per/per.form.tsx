import { useState, type FormEvent } from 'react';
import { useAuthSession } from '../../../cor/auth.ts';
import { useI18n } from '../../../cor/i18n-context.ts';
import { Field } from '../../../utl/frm/field.tsx';
import { FormActions } from '../../../utl/frm/form-actions.tsx';
import { Input } from '../../../utl/frm/input.tsx';
import { Select } from '../../../utl/frm/select.tsx';
import { Alert } from '../../../utl/uix/alert.tsx';
import { userQueries } from '../usr/usr.service.ts';
import { validatePersonFormPayload } from './per.form.util.ts';
import type { Person } from './per.type.ts';

export interface PersonFormProps {
  initial?: Person | null;
  submitting: boolean;
  serverError: string | null;
  onSubmit: (payload: Partial<Person>) => void;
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
  const canListUsers = !initial && (session?.user.role === 'tenant' || session?.user.role === 'admin');
  const usersQuery = userQueries.useList({ page: 1, size: 0, is_active: true }, canListUsers);

  const [userId, setUserId] = useState(initial?.user_id ?? '');
  const [firstName, setFirstName] = useState(initial?.first_name ?? '');
  const [lastName, setLastName] = useState(initial?.last_name ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [userError, setUserError] = useState<string | undefined>(undefined);
  const [firstError, setFirstError] = useState<string | undefined>(undefined);
  const [lastError, setLastError] = useState<string | undefined>(undefined);
  const [phoneError, setPhoneError] = useState<string | undefined>(undefined);

  const userOptions = [
    { value: '', label: t('person.selectUserPlaceholder') },
    ...(usersQuery.data?.results ?? []).map((u) => ({
      value: u.id ?? '',
      label: u.email ?? u.id ?? '',
    })),
  ];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setUserError(undefined);
    setFirstError(undefined);
    setLastError(undefined);
    setPhoneError(undefined);

    const result = validatePersonFormPayload(
      { user_id: userId, first_name: firstName, last_name: lastName, phone },
      initial,
    );
    if (!result.ok) {
      if (result.field === 'user_id') setUserError(t(result.errorKey));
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

      {!initial && (
        <Field label={t('person.field.userId')} htmlFor="person-user-id" required error={userError}>
          {canListUsers && (usersQuery.data?.results?.length ?? 0) > 0 ? (
            <Select
              id="person-user-id"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              options={userOptions}
            />
          ) : (
            <Input
              id="person-user-id"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              hasError={Boolean(userError)}
              required
            />
          )}
        </Field>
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
