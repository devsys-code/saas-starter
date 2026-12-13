import { useI18n } from '../../../cor/i18n-context.ts';
import { Button } from '../../../utl/frm/button.tsx';
import { Badge, type BadgeVariant } from '../../../utl/uix/badge.tsx';
import { DetailField } from '../../../utl/uix/detail-field.tsx';
import { MetadataBox } from '../../../utl/uix/metadata-box.tsx';
import type { User, UserRole } from './usr.type.ts';

const ROLE_VARIANT: Record<UserRole, BadgeVariant> = {
  tenant: 'primary',
  admin: 'warning',
  member: 'success',
  viewer: 'neutral',
};

export interface UserDetailProps {
  user: User;
  busy: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onRestore: () => void;
}

export function UserDetail({ user, busy, onEdit, onDelete, onRestore }: UserDetailProps) {
  const { t, formatDate } = useI18n();
  const role = user.role ?? 'member';
  const isActive = user.is_active ?? true;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Badge variant={ROLE_VARIANT[role]}>{t(`user.role.${role}`)}</Badge>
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
        <DetailField label={t('user.field.email')}>
          <span className="text-base font-semibold">{user.email}</span>
        </DetailField>
        <DetailField label={t('user.field.role')}>
          <span>{t(`user.role.${role}`)}</span>
        </DetailField>
      </dl>

      <MetadataBox>
        <DetailField label={t('user.field.id')}>
          <code className="text-xs">{user.id}</code>
        </DetailField>
        <DetailField label={t('user.field.tenantId')}>
          <code className="text-xs">{user.tenant_id ?? '—'}</code>
        </DetailField>
        <DetailField label={t('user.field.createdAt')}>{formatDate(user.created_at)}</DetailField>
        <DetailField label={t('user.field.updatedAt')}>{formatDate(user.updated_at)}</DetailField>
        <DetailField label={t('user.field.deletedAt')}>{formatDate(user.deleted_at)}</DetailField>
      </MetadataBox>
    </div>
  );
}
