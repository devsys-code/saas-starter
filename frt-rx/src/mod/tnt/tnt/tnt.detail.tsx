import { useI18n } from '../../../cor/i18n-context.ts';
import { Button } from '../../../utl/frm/button.tsx';
import { Badge } from '../../../utl/uix/badge.tsx';
import { DetailField } from '../../../utl/uix/detail-field.tsx';
import { MetadataBox } from '../../../utl/uix/metadata-box.tsx';
import type { Tenant } from './tnt.type.ts';

export interface TenantDetailProps {
  tenant: Tenant;
  busy: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onRestore: () => void;
}

export function TenantDetail({ tenant, busy, onEdit, onDelete, onRestore }: TenantDetailProps) {
  const { t, formatDate } = useI18n();
  const isActive = tenant.is_active ?? true;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Badge variant={isActive ? 'success' : 'danger'}>
            {isActive ? t('common.active') : t('common.inactive')}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          {isActive ? (
            <>
              <Button variant="secondary" size="sm" onClick={onEdit} disabled={busy}>
                {t('common.edit')}
              </Button>
              <Button variant="danger" size="sm" onClick={onDelete} disabled={busy}>
                {t('common.delete')}
              </Button>
            </>
          ) : (
            <Button variant="primary" size="sm" onClick={onRestore} disabled={busy}>
              {t('common.restore')}
            </Button>
          )}
        </div>
      </div>

      <dl className="space-y-4">
        <DetailField label={t('tenant.field.name')}>
          <span className="text-base font-semibold">{tenant.name}</span>
        </DetailField>
        <DetailField label={t('tenant.field.slug')}>
          <code className="text-xs">{tenant.slug}</code>
        </DetailField>
      </dl>

      <MetadataBox>
        <DetailField label={t('tenant.field.id')}>
          <code className="text-xs">{tenant.id}</code>
        </DetailField>
        <DetailField label={t('tenant.field.createdAt')}>{formatDate(tenant.created_at)}</DetailField>
        <DetailField label={t('tenant.field.updatedAt')}>{formatDate(tenant.updated_at)}</DetailField>
        <DetailField label={t('tenant.field.deletedAt')}>{formatDate(tenant.deleted_at)}</DetailField>
      </MetadataBox>
    </div>
  );
}
