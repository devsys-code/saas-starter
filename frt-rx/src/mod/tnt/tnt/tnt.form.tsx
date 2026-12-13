import { useState, type FormEvent } from 'react';
import { useI18n } from '../../../cor/i18n-context.ts';
import { Field } from '../../../utl/frm/field.tsx';
import { FormActions } from '../../../utl/frm/form-actions.tsx';
import { Input } from '../../../utl/frm/input.tsx';
import { Alert } from '../../../utl/uix/alert.tsx';
import { validateTenantFormPayload } from './tnt.form.util.ts';
import type { Tenant } from './tnt.type.ts';

export interface TenantFormProps {
  initial?: Tenant | null;
  submitting: boolean;
  serverError: string | null;
  onSubmit: (payload: Partial<Tenant>) => void;
  onCancel: () => void;
}

export function TenantForm({
  initial,
  submitting,
  serverError,
  onSubmit,
  onCancel,
}: TenantFormProps) {
  const { t } = useI18n();
  const [name, setName] = useState(initial?.name ?? '');
  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const [slugError, setSlugError] = useState<string | undefined>(undefined);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setNameError(undefined);
    setSlugError(undefined);

    const result = validateTenantFormPayload({ name, slug }, initial);
    if (!result.ok) {
      if (result.field === 'name') {
        setNameError(t(result.errorKey));
      } else {
        setSlugError(t(result.errorKey));
      }
      return;
    }

    onSubmit(result.payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
      {serverError && <Alert variant="danger">{serverError}</Alert>}

      <Field label={t('tenant.field.name')} htmlFor="tenant-name" required error={nameError}>
        <Input
          id="tenant-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={120}
          hasError={Boolean(nameError)}
          required
        />
      </Field>

      <Field label={t('tenant.field.slug')} htmlFor="tenant-slug" required error={slugError}>
        <Input
          id="tenant-slug"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          maxLength={80}
          hasError={Boolean(slugError)}
          required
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
