import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { DetailField } from '../../../shr/cmp/uix/detail-field.tsx';
import { DetailList } from '../../../shr/cmp/uix/detail-list.tsx';
import { MetadataBox } from '../../../shr/cmp/uix/metadata-box.tsx';
import { formatIsoDate } from '../../../shr/utl/format.utl.ts';
import type { ExchangeRate } from './fxr.type.ts';

export const ExchangeRateDetail = ({ exchangeRate }: { exchangeRate: ExchangeRate }) => {
  const { t } = useI18n();

  return (
    <div className="space-y-3">
      <DetailList>
        <DetailField label={t('fxr.fromCurrency')} value={exchangeRate.from_currency_id} mono />
        <DetailField label={t('fxr.toCurrency')} value={exchangeRate.to_currency_id} mono />
        <DetailField label={t('fxr.rate')} value={exchangeRate.rate} mono />
        <DetailField label={t('fxr.effectiveAt')} value={formatIsoDate(exchangeRate.effective_at)} />
        <DetailField label={t('fxr.source')} value={exchangeRate.source ?? '—'} />
      </DetailList>
      <MetadataBox record={exchangeRate} />
    </div>
  );
};
