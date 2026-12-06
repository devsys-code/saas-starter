import type { TranslationKey } from '../../../cor/i18n/translations';
import type { I18nService } from '../../../cor/i18n/i18n.service';
import type { TrafficStatus } from '../../../cor/ser/models';
import type { ColumnDef } from '../../../shr/tbl/crud-table';
import type { Task } from './tsk.type';

const statusKey: Record<TrafficStatus, TranslationKey> = {
  green: 'status.green',
  yellow: 'status.yellow',
  red: 'status.red',
};

export const taskColumns = (i18n: I18nService): ColumnDef<Task>[] => [
  { key: 'title', header: i18n.t('tsk.titleCol'), sortable: true, cell: (row) => row.title },
  { key: 'status', header: i18n.t('common.status'), sortable: true, cell: (row) => i18n.t(statusKey[row.status]) },
  { key: 'due_date', header: i18n.t('tsk.dueCol'), sortable: true, cell: (row) => row.due_date?.slice(0, 10) ?? '' },
  { key: 'created_at', header: i18n.t('common.createdAt'), sortable: true, cell: (row) => row.created_at },
];
