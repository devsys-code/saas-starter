import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { DetailField } from '../../../shr/cmp/uix/detail-field.tsx';
import { DetailList } from '../../../shr/cmp/uix/detail-list.tsx';
import { MetadataBox } from '../../../shr/cmp/uix/metadata-box.tsx';
import type { Currency } from './cur.type.ts';

export const CurrencyDetail = ({ currency }: { currency: Currency }) => {
  const { t } = useI18n();

  return (
    <div className="space-y-3">
      <DetailList>
        <DetailField label={t('cur.code')} value={currency.code} mono />
        <DetailField label={t('cur.name')} value={currency.name} />
        <DetailField label={t('cur.symbol')} value={currency.symbol} />
        <DetailField label={t('cur.decimals')} value={currency.decimals} />
        <DetailField
          label={t('cur.isBase')}
          value={currency.is_base ? t('common.yes') : t('common.no')}
        />
        <DetailField
          label={t('cur.allowsSubscription')}
          value={currency.allows_subscription ? t('common.yes') : t('common.no')}
        />
      </DetailList>
      <MetadataBox record={currency} />
    </div>
  );
};
