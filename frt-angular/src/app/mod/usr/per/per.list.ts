import type { I18nService } from '../../../cor/i18n/i18n.service';
import type { ColumnDef } from '../../../shr/tbl/crud-table';
import type { Person } from './per.type';

export const personColumns = (i18n: I18nService): ColumnDef<Person>[] => [
  { key: 'first_name', header: i18n.t('per.firstName'), sortable: true, cell: (row) => row.first_name },
  { key: 'last_name', header: i18n.t('per.lastName'), sortable: true, cell: (row) => row.last_name },
  { key: 'phone', header: i18n.t('per.phone'), sortable: true, cell: (row) => row.phone ?? '' },
];
