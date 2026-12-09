import { useState, type FormEvent } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { DateInput } from '../../../shr/cmp/frm/date-input.tsx';
import { FormActions } from '../../../shr/cmp/frm/form-actions.tsx';
import { Input } from '../../../shr/cmp/frm/input.tsx';
import { SelectFilter } from '../../../shr/cmp/frm/select-filter.tsx';
import { fromDateInputValue, toDateInputValue } from '../../../shr/utl/format.utl.ts';
import { currencyService } from '../cur/cur.service.ts';
import type { Currency } from '../cur/cur.type.ts';
import type {
  CreateExchangeRateDto,
  ExchangeRate,
  UpdateExchangeRateDto,
} from './fxr.type.ts';

export interface ExchangeRateFormProps {
  initialData: ExchangeRate | null;
  onSubmitCreate: (payload: CreateExchangeRateDto) => Promise<void>;
  onSubmitUpdate: (id: string, payload: UpdateExchangeRateDto) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export const ExchangeRateForm = ({
  initialData,
  onSubmitCreate,
  onSubmitUpdate,
  onCancel,
  isSubmitting,
}: ExchangeRateFormProps) => {
  const { t } = useI18n();
  const [fromId, setFromId] = useState<string | null>(initialData?.from_currency_id ?? null);
  const [toId, setToId] = useState<string | null>(initialData?.to_currency_id ?? null);
  const [rate, setRate] = useState(initialData !== null ? String(initialData.rate) : '');
  const [effectiveAt, setEffectiveAt] = useState(() =>
    toDateInputValue(initialData?.effective_at ?? new Date().toISOString()),
  );
  const [source, setSource] = useState(initialData?.source ?? '');
  const [pairError, setPairError] = useState<string | undefined>();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fromId || !toId || fromId === toId) {
      setPairError(t('fxr.pairRequired'));
      return;
    }
    setPairError(undefined);

    const parsedDate = fromDateInputValue(effectiveAt) ?? new Date().toISOString();
    const trimmedSource = source.trim();
    const payload: CreateExchangeRateDto = {
      from_currency_id: fromId,
      to_currency_id: toId,
      rate: Number(rate),
      effective_at: parsedDate,
      source: trimmedSource ? trimmedSource : null,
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
        <SelectFilter<Currency>
          label={t('fxr.fromCurrency')}
          required
          value={fromId}
          onChange={setFromId}
          fetchList={currencyService.list}
          fetchById={(id, signal) => currencyService.detail(id, true, signal)}
          getOptionLabel={(c) => `${c.code} — ${c.name}`}
          placeholder={t('common.select')}
        />
        <SelectFilter<Currency>
          label={t('fxr.toCurrency')}
          required
          value={toId}
          onChange={setToId}
          fetchList={currencyService.list}
          fetchById={(id, signal) => currencyService.detail(id, true, signal)}
          getOptionLabel={(c) => `${c.code} — ${c.name}`}
          placeholder={t('common.select')}
          error={pairError}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Input
          label={t('fxr.rate')}
          type="number"
          step="0.000001"
          min="0.000001"
          required
          value={rate}
          onChange={(e) => setRate(e.target.value)}
          placeholder="50.000000"
        />
        <DateInput
          label={t('fxr.effectiveAt')}
          required
          value={effectiveAt}
          onChange={setEffectiveAt}
        />
      </div>

      <Input
        label={t('fxr.source')}
        maxLength={50}
        value={source}
        onChange={(e) => setSource(e.target.value)}
        placeholder="BCV"
      />

      <FormActions onCancel={onCancel} isSubmitting={isSubmitting} />
    </form>
  );
};
