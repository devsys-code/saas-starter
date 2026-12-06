import type { I18nService } from '../../../cor/i18n/i18n.service';
import type { ColumnDef } from '../../../shr/tbl/crud-table';
import type { Payment } from './pay.type';

export const paymentColumns = (i18n: I18nService): ColumnDef<Payment>[] => [
  { key: 'amount', header: i18n.t('pay.amount'), sortable: true, cell: (row) => String(row.amount) },
  { key: 'currency', header: i18n.t('pay.currency'), sortable: true, cell: (row) => row.currency },
  { key: 'status', header: i18n.t('common.status'), sortable: true, cell: (row) => row.status },
];
