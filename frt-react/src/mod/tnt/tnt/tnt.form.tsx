import { useState, type FormEvent } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { FormActions } from '../../../shr/cmp/frm/form-actions.tsx';
import { Input } from '../../../shr/cmp/frm/input.tsx';
import type { CreateTenantDto, Tenant, UpdateTenantDto } from './tnt.type.ts';

export interface TenantFormProps {
  initialData: Tenant | null;
  onSubmitCreate: (payload: CreateTenantDto) => Promise<void>;
  onSubmitUpdate: (id: string, payload: UpdateTenantDto) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export const TenantForm = ({
  initialData,
  onSubmitCreate,
  onSubmitUpdate,
  onCancel,
  isSubmitting,
}: TenantFormProps) => {
  const { t } = useI18n();
  const [name, setName] = useState(initialData?.name ?? '');
  const [slug, setSlug] = useState(initialData?.slug ?? '');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload: CreateTenantDto = {
      name: name.trim(),
      slug: slug.trim(),
    };

    if (initialData) {
      await onSubmitUpdate(initialData.id, payload);
    } else {
      await onSubmitCreate(payload);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <Input
        label={t('tnt.name')}
        required
        maxLength={120}
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Acme Corp"
      />

      <Input
        label={t('tnt.slug')}
        required
        maxLength={80}
        pattern="^[a-z0-9-]+$"
        value={slug}
        onChange={(e) => setSlug(e.target.value)}
        placeholder="acme-corp"
        hint={t('tnt.slugHint')}
      />

      <FormActions onCancel={onCancel} isSubmitting={isSubmitting} />
    </form>
  );
};
