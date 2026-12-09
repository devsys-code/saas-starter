import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { DetailField } from '../../../shr/cmp/uix/detail-field.tsx';
import { DetailList } from '../../../shr/cmp/uix/detail-list.tsx';
import { MetadataBox } from '../../../shr/cmp/uix/metadata-box.tsx';
import { TrafficStatusBadge } from '../../../shr/cmp/uix/status-badge.tsx';
import { formatDateOnly } from '../../../shr/utl/format.utl.ts';
import type { Subscription } from './sub.type.ts';

export const SubscriptionDetail = ({ subscription }: { subscription: Subscription }) => {
  const { t } = useI18n();
  return (
    <div>
      <DetailList>
        <DetailField label={t('sub.plan')} value={subscription.plan_name} />
        <DetailField label={t('sub.amount')} value={subscription.amount} mono />
        <DetailField label={t('sub.currency')} value={subscription.currency_id} mono />
        <DetailField
          label={t('common.status')}
          value={<TrafficStatusBadge status={subscription.status} />}
        />
        <DetailField label="Tenant ID" value={subscription.tenant_id} mono fullWidth />
        <DetailField label={t('sub.startCol')} value={formatDateOnly(subscription.start_date)} />
        <DetailField label={t('sub.endCol')} value={formatDateOnly(subscription.end_date)} />
      </DetailList>
      <MetadataBox record={subscription} />
    </div>
  );
};
