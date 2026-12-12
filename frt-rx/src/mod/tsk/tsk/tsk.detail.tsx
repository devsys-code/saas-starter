import { useI18n } from '../../../cor/i18n-context.ts';
import { Button } from '../../../utl/frm/button.tsx';
import { Badge } from '../../../utl/uix/badge.tsx';
import { DetailField } from '../../../utl/uix/detail-field.tsx';
import { MetadataBox } from '../../../utl/uix/metadata-box.tsx';
import { StatusBadge } from '../../../utl/uix/status-badge.tsx';
import type { Task } from './tsk.type.ts';

export interface TaskDetailProps {
  task: Task;
  busy: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onRestore: () => void;
}

export function TaskDetail({ task, busy, onEdit, onDelete, onRestore }: TaskDetailProps) {
  const { t, formatDate } = useI18n();

  const status = task.status ?? 'yellow';
  const isActive = task.is_active ?? true;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <StatusBadge status={status} label={t(`task.status.${status}`)} />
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
        <DetailField label={t('task.field.title')}>
          <span className="text-base font-semibold">{task.title}</span>
        </DetailField>
        <DetailField label={t('task.field.description')}>
          {task.description ? (
            <p className="whitespace-pre-wrap">{task.description}</p>
          ) : (
            <span className="text-muted">—</span>
          )}
        </DetailField>
      </dl>

      <MetadataBox>
        <DetailField label={t('task.field.id')}>
          <code className="text-xs">{task.id}</code>
        </DetailField>
        <DetailField label={t('task.field.createdAt')}>{formatDate(task.created_at)}</DetailField>
        <DetailField label={t('task.field.updatedAt')}>{formatDate(task.updated_at)}</DetailField>
        <DetailField label={t('task.field.deletedAt')}>{formatDate(task.deleted_at)}</DetailField>
      </MetadataBox>
    </div>
  );
}
