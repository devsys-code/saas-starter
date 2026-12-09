import { useState, type FormEvent } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { FormActions } from '../../../shr/cmp/frm/form-actions.tsx';
import { Input } from '../../../shr/cmp/frm/input.tsx';
import { Select } from '../../../shr/cmp/frm/select.tsx';
import type { CreateCurrencyDto, Currency, UpdateCurrencyDto } from './cur.type.ts';

export interface CurrencyFormProps {
  initialData: Currency | null;
  onSubmitCreate: (payload: CreateCurrencyDto) => Promise<void>;
  onSubmitUpdate: (id: string, payload: UpdateCurrencyDto) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export const CurrencyForm = ({
  initialData,
  onSubmitCreate,
  onSubmitUpdate,
  onCancel,
  isSubmitting,
}: CurrencyFormProps) => {
  const { t } = useI18n();
  const [code, setCode] = useState(initialData?.code ?? '');
  const [name, setName] = useState(initialData?.name ?? '');
  const [symbol, setSymbol] = useState(initialData?.symbol ?? '');
  const [decimals, setDecimals] = useState(
    initialData !== null ? String(initialData.decimals) : '2',
  );
  const [isBase, setIsBase] = useState(initialData?.is_base ? 'true' : 'false');
  const [allowsSub, setAllowsSub] = useState(
    initialData?.allows_subscription === false ? 'false' : 'true',
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload: CreateCurrencyDto = {
      code: code.trim().toUpperCase(),
      name: name.trim(),
      symbol: symbol.trim(),
      decimals: Number(decimals || '2'),
      is_base: isBase === 'true',
      allows_subscription: allowsSub === 'true',
    };

    if (initialData) {
      await onSubmitUpdate(initialData.id, payload);
    } else {
      await onSubmitCreate(payload);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <Input
          label={t('cur.code')}
          required
          maxLength={10}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="USD"
        />
        <Input
          label={t('cur.symbol')}
          required
          maxLength={10}
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          placeholder="$"
        />
      </div>

      <Input
        label={t('cur.name')}
        required
        maxLength={80}
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="US Dollar"
      />

      <div className="grid grid-cols-3 gap-2">
        <Input
          label={t('cur.decimals')}
          type="number"
          min={0}
          max={6}
          required
          value={decimals}
          onChange={(e) => setDecimals(e.target.value)}
        />
        <Select
          label={t('cur.isBase')}
          value={isBase}
          onChange={setIsBase}
          options={[
            { value: 'false', label: t('common.no') },
            { value: 'true', label: t('common.yes') },
          ]}
        />
        <Select
          label={t('cur.allowsSubscription')}
          value={allowsSub}
          onChange={setAllowsSub}
          options={[
            { value: 'true', label: t('common.yes') },
            { value: 'false', label: t('common.no') },
          ]}
        />
      </div>

      <FormActions onCancel={onCancel} isSubmitting={isSubmitting} />
    </form>
  );
};
