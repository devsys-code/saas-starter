import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { DetailField } from '../../../shr/cmp/uix/detail-field.tsx';
import { DetailList } from '../../../shr/cmp/uix/detail-list.tsx';
import { MetadataBox } from '../../../shr/cmp/uix/metadata-box.tsx';
import { TrafficStatusBadge } from '../../../shr/cmp/uix/status-badge.tsx';
import { formatDateOnly } from '../../../shr/utl/format.utl.ts';
import type { Task } from './tsk.type.ts';

export const TaskDetail = ({ task }: { task: Task }) => {
  const { t } = useI18n();
  return (
    <div>
      <DetailList>
        <DetailField label={t('tsk.titleCol')} value={task.title} fullWidth />
        <DetailField label={t('tsk.price')} value={task.price} mono />
        <DetailField label={t('common.status')} value={<TrafficStatusBadge status={task.status} />} />
        <DetailField label={t('tsk.dueDate')} value={formatDateOnly(task.due_date)} />
        <DetailField label="Tenant ID" value={task.tenant_id} mono />
        <DetailField label={t('tsk.assignedUser')} value={task.user_id} mono />
        <DetailField label={t('tsk.description')} value={task.description} fullWidth />
      </DetailList>
      <MetadataBox record={task} />
    </div>
  );
};
