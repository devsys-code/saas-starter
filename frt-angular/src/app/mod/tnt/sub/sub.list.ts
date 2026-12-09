import type { I18nService } from '../../../cor/i18n/i18n.service';
import type { ColumnDef } from '../../../shr/tbl/crud-table';
import type { Subscription } from './sub.type';

export const subscriptionColumns = (i18n: I18nService): ColumnDef<Subscription>[] => [
  { key: 'plan_name', header: i18n.t('sub.plan'), sortable: true, cell: (row) => row.plan_name },
  { key: 'amount', header: i18n.t('sub.amount'), sortable: true, cell: (row) => String(row.amount) },
  { key: 'currency_id', header: i18n.t('sub.currency'), sortable: true, cell: (row) => row.currency_id.slice(0, 8) },
  { key: 'status', header: i18n.t('common.status'), sortable: true, cell: (row) => row.status },
  { key: 'start_date', header: i18n.t('sub.startCol'), sortable: true, cell: (row) => row.start_date.slice(0, 10) },
];
