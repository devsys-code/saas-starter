import { useState, type FormEvent } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { FormActions } from '../../../shr/cmp/frm/form-actions.tsx';
import { Input } from '../../../shr/cmp/frm/input.tsx';
import { SelectFilter } from '../../../shr/cmp/frm/select-filter.tsx';
import { currencyService } from '../../fin/cur/cur.service.ts';
import type { Currency } from '../../fin/cur/cur.type.ts';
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
  const [countryCode, setCountryCode] = useState(initialData?.country_code ?? 'US');
  const [refCurrencyId, setRefCurrencyId] = useState<string | null>(
    initialData?.reference_currency_id ?? null,
  );
  const [currencyId, setCurrencyId] = useState<string | null>(
    initialData?.currency_id ?? null,
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload: CreateTenantDto = {
      name: name.trim(),
      slug: slug.trim(),
      country_code: countryCode.trim().toUpperCase() || 'US',
      ...(refCurrencyId ? { reference_currency_id: refCurrencyId } : {}),
      ...(currencyId ? { currency_id: currencyId } : {}),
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

      <div className="grid grid-cols-2 gap-2">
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
        <Input
          label={t('tnt.countryCode')}
          required
          minLength={2}
          maxLength={2}
          pattern="^[A-Za-z]{2}$"
          value={countryCode}
          onChange={(e) => setCountryCode(e.target.value)}
          placeholder="VE"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <SelectFilter<Currency>
          label={t('tnt.referenceCurrency')}
          value={refCurrencyId}
          onChange={setRefCurrencyId}
          fetchList={currencyService.list}
          fetchById={(id, signal) => currencyService.detail(id, true, signal)}
          getOptionLabel={(c) => `${c.code} — ${c.name}`}
          placeholder={t('common.select')}
        />
        <SelectFilter<Currency>
          label={t('tnt.currency')}
          value={currencyId}
          onChange={setCurrencyId}
          fetchList={currencyService.list}
          fetchById={(id, signal) => currencyService.detail(id, true, signal)}
          getOptionLabel={(c) => `${c.code} — ${c.name}`}
          placeholder={t('common.select')}
        />
      </div>

      <FormActions onCancel={onCancel} isSubmitting={isSubmitting} />
    </form>
  );
};
