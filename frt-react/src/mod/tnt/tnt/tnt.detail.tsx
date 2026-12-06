import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { DetailField } from '../../../shr/cmp/uix/detail-field.tsx';
import { DetailList } from '../../../shr/cmp/uix/detail-list.tsx';
import { MetadataBox } from '../../../shr/cmp/uix/metadata-box.tsx';
import type { Tenant } from './tnt.type.ts';

export const TenantDetail = ({ tenant }: { tenant: Tenant }) => {
  const { t } = useI18n();
  return (
    <div>
      <DetailList>
        <DetailField label={t('tnt.name')} value={tenant.name} />
        <DetailField label={t('tnt.slug')} value={tenant.slug} mono />
      </DetailList>
      <MetadataBox record={tenant} />
    </div>
  );
};
