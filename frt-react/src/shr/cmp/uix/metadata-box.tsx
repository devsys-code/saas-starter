import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { formatIsoDate } from '../../utl/format.utl.ts';
import { DetailField } from './detail-field.tsx';
import { DetailList } from './detail-list.tsx';
import { ActiveStatusBadge } from './status-badge.tsx';

export interface MetadataRecord {
  id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export const MetadataBox = ({ record }: { record: MetadataRecord }) => {
  const { t } = useI18n();
  return (
    <div className="mt-4 rounded-md border border-border bg-surface/60 p-3">
      <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {t('common.metadata')}
      </h3>
      <DetailList>
        <DetailField label={t('common.id')} value={record.id} mono />
        <DetailField label={t('common.status')} value={<ActiveStatusBadge isActive={record.is_active} />} />
        <DetailField label={t('common.createdAt')} value={formatIsoDate(record.created_at)} />
        <DetailField label={t('common.updatedAt')} value={formatIsoDate(record.updated_at)} />
        {record.deleted_at ? (
          <DetailField label={t('common.deletedAt')} value={formatIsoDate(record.deleted_at)} />
        ) : null}
      </DetailList>
    </div>
  );
};
