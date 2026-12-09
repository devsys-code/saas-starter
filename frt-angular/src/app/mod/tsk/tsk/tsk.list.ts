import type { TemplateRef } from '@angular/core';
import type { I18nService } from '../../../cor/i18n/i18n.service';
import type { TranslationKey } from '../../../cor/i18n/translations';
import type { TrafficStatus } from '../../../cor/ser/models';
import type { ColumnDef } from '../../../shr/tbl/crud-table';
import { formatDateOnly, formatIsoDate, shortUuid } from '../../../shr/utl/format.utl';
import { formatTaskPrice } from './tsk.service';
import type { Task, TaskPricingMap } from './tsk.type';

const statusKey: Record<TrafficStatus, TranslationKey> = {
  green: 'status.green',
  yellow: 'status.yellow',
  red: 'status.red',
};

export interface TaskCellTemplates {
  title?: TemplateRef<{ $implicit: Task }>;
  price?: TemplateRef<{ $implicit: Task }>;
  status?: TemplateRef<{ $implicit: Task }>;
  dueDate?: TemplateRef<{ $implicit: Task }>;
  user?: TemplateRef<{ $implicit: Task }>;
  tenant?: TemplateRef<{ $implicit: Task }>;
  createdAt?: TemplateRef<{ $implicit: Task }>;
}

export const taskColumns = (
  i18n: I18nService,
  templates: TaskCellTemplates = {},
  pricingMap: TaskPricingMap = {},
): ColumnDef<Task>[] => [
  {
    key: 'title',
    header: i18n.t('tsk.titleCol'),
    sortable: true,
    filter: { type: 'text', keyPrefix: 'title', placeholder: i18n.t('common.search') },
    cell: (row) => row.title,
    cellTemplate: templates.title,
  },
  {
    key: 'price',
    header: i18n.t('tsk.price'),
    sortable: true,
    filter: { type: 'numberRange', minKey: 'price_min', maxKey: 'price_max' },
    cell: (row) => {
      const formatted = formatTaskPrice(row.price, pricingMap[row.tenant_id]);
      return formatted.converted
        ? `${formatted.primary} (${formatted.converted})`
        : formatted.primary;
    },
    cellTemplate: templates.price,
  },
  {
    key: 'status',
    header: i18n.t('common.status'),
    sortable: true,
    filter: {
      type: 'select',
      key: 'status',
      options: [
        { value: 'green', label: i18n.t('status.green') },
        { value: 'yellow', label: i18n.t('status.yellow') },
        { value: 'red', label: i18n.t('status.red') },
      ],
    },
    cell: (row) => i18n.t(statusKey[row.status]),
    cellTemplate: templates.status,
  },
  {
    key: 'due_date',
    header: i18n.t('tsk.dueCol'),
    sortable: true,
    filter: { type: 'date', keyPrefix: 'due_date' },
    cell: (row) => formatDateOnly(row.due_date),
    cellTemplate: templates.dueDate,
  },
  {
    key: 'user_id',
    header: i18n.t('tsk.assignedCol'),
    sortable: true,
    filter: { type: 'exact', key: 'user_id', placeholder: i18n.t('filter.exactPlaceholder') },
    cell: (row) => shortUuid(row.user_id),
    cellTemplate: templates.user,
  },
  {
    key: 'tenant_id',
    header: i18n.t('tnt.entity'),
    sortable: true,
    filter: { type: 'exact', key: 'tenant_id', placeholder: i18n.t('filter.exactPlaceholder') },
    cell: (row) => shortUuid(row.tenant_id),
    cellTemplate: templates.tenant,
  },
  {
    key: 'created_at',
    header: i18n.t('common.createdAt'),
    sortable: true,
    filter: { type: 'date', keyPrefix: 'created_at' },
    cell: (row) => formatIsoDate(row.created_at),
    cellTemplate: templates.createdAt,
  },
];
