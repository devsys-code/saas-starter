import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { DetailField } from '../../../shr/cmp/uix/detail-field.tsx';
import { DetailList } from '../../../shr/cmp/uix/detail-list.tsx';
import { MetadataBox } from '../../../shr/cmp/uix/metadata-box.tsx';
import { TrafficStatusBadge } from '../../../shr/cmp/uix/status-badge.tsx';
import { formatDateOnly } from '../../../shr/utl/format.utl.ts';
import type { Payment } from './pay.type.ts';

export const PaymentDetail = ({ payment }: { payment: Payment }) => {
  const { t } = useI18n();
  return (
    <div>
      <DetailList>
        <DetailField label={t('pay.amount')} value={payment.amount} mono />
        <DetailField label={t('pay.currency')} value={payment.currency_id} mono />
        <DetailField label={t('pay.exchangeRate')} value={payment.exchange_rate} mono />
        <DetailField label={t('pay.baseAmount')} value={payment.base_amount} mono />
        <DetailField label={t('common.status')} value={<TrafficStatusBadge status={payment.status} />} />
        <DetailField label={t('pay.paidAt')} value={formatDateOnly(payment.paid_at)} />
        <DetailField
          label={t('pay.subscriptionId')}
          value={payment.subscription_id}
          mono
          fullWidth
        />
      </DetailList>
      <MetadataBox record={payment} />
    </div>
  );
};
