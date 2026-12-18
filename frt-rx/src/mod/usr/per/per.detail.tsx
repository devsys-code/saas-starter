import { useI18n } from '../../../cor/i18n-context.ts';
import { Button } from '../../../utl/frm/button.tsx';
import { Badge } from '../../../utl/uix/badge.tsx';
import { DetailField } from '../../../utl/uix/detail-field.tsx';
import { MetadataBox } from '../../../utl/uix/metadata-box.tsx';
import type { Person } from './per.type.ts';

export interface PersonDetailProps {
  person: Person;
  busy: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onRestore: () => void;
}

export function PersonDetail({ person, busy, onEdit, onDelete, onRestore }: PersonDetailProps) {
  const { t, formatDate } = useI18n();
  const isActive = person.is_active ?? true;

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
        <DetailField label={t('person.field.firstName')}>
          <span className="text-base font-semibold">{person.first_name}</span>
        </DetailField>
        <DetailField label={t('person.field.lastName')}>
          <span className="text-base font-semibold">{person.last_name}</span>
        </DetailField>
        <DetailField label={t('user.field.email')}>
          <span>{person.user_email ?? '—'}</span>
        </DetailField>
        <DetailField label={t('user.field.role')}>
          <Badge variant="neutral">{person.user_role ?? '—'}</Badge>
        </DetailField>
        <DetailField label={t('person.field.phone')}>
          {person.phone ? <span>{person.phone}</span> : <span className="text-muted">—</span>}
        </DetailField>
      </dl>

      <MetadataBox>
        <DetailField label={t('person.field.id')}>
          <code className="text-xs">{person.id}</code>
        </DetailField>
        <DetailField label={t('person.field.userId')}>
          <code className="text-xs">{person.user_id ?? '—'}</code>
        </DetailField>
        <DetailField label={t('person.field.createdAt')}>{formatDate(person.created_at)}</DetailField>
        <DetailField label={t('person.field.updatedAt')}>{formatDate(person.updated_at)}</DetailField>
        <DetailField label={t('person.field.deletedAt')}>{formatDate(person.deleted_at)}</DetailField>
      </MetadataBox>
    </div>
  );
}
