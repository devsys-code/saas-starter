import type { I18nService } from '../../../cor/i18n/i18n.service';
import type { ColumnDef } from '../../../shr/tbl/crud-table';
import type { Tenant } from './tnt.type';

export const tenantColumns = (i18n: I18nService): ColumnDef<Tenant>[] => [
  { key: 'name', header: i18n.t('tnt.name'), sortable: true, cell: (row) => row.name },
  { key: 'slug', header: i18n.t('tnt.slug'), sortable: true, cell: (row) => row.slug },
  { key: 'country_code', header: i18n.t('tnt.countryCode'), sortable: true, cell: (row) => row.country_code },
  { key: 'reference_currency_id', header: i18n.t('tnt.referenceCurrency'), cell: (row) => row.reference_currency_id.slice(0, 8) },
  { key: 'currency_id', header: i18n.t('tnt.currency'), cell: (row) => row.currency_id.slice(0, 8) },
  { key: 'created_at', header: i18n.t('common.createdAt'), sortable: true, cell: (row) => row.created_at },
];
