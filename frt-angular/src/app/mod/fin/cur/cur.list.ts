import type { I18nService } from '../../../cor/i18n/i18n.service';
import type { ColumnDef } from '../../../shr/tbl/crud-table';
import type { Currency } from './cur.type';

export const currencyColumns = (i18n: I18nService): ColumnDef<Currency>[] => [
  { key: 'code', header: i18n.t('cur.code'), sortable: true, cell: (row) => row.code },
  { key: 'name', header: i18n.t('cur.name'), sortable: true, cell: (row) => row.name },
  { key: 'symbol', header: i18n.t('cur.symbol'), cell: (row) => row.symbol },
  { key: 'decimals', header: i18n.t('cur.decimals'), sortable: true, cell: (row) => String(row.decimals) },
  {
    key: 'is_base',
    header: i18n.t('cur.isBase'),
    sortable: true,
    cell: (row) => (row.is_base ? i18n.t('common.yes') : i18n.t('common.no')),
  },
  {
    key: 'allows_subscription',
    header: i18n.t('cur.allowsSubscription'),
    sortable: true,
    cell: (row) => (row.allows_subscription ? i18n.t('common.yes') : i18n.t('common.no')),
  },
];
