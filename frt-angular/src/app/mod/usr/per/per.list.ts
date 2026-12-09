import type { I18nService } from '../../../cor/i18n/i18n.service';
import type { ColumnDef } from '../../../shr/tbl/crud-table';
import type { Person } from './per.type';

export const personColumns = (i18n: I18nService): ColumnDef<Person>[] => [
  { key: 'first_name', header: i18n.t('per.firstName'), sortable: true, cell: (row) => row.first_name },
  { key: 'last_name', header: i18n.t('per.lastName'), sortable: true, cell: (row) => row.last_name },
  { key: 'phone', header: i18n.t('per.phone'), sortable: true, cell: (row) => row.phone ?? '—' },
  { key: 'email', header: i18n.t('usr.email'), cell: (row) => row.email ?? '—' },
  { key: 'role', header: i18n.t('auth.role'), cell: (row) => row.role ?? '—' },
  {
    key: 'is_connected',
    header: i18n.t('usr.connected'),
    cell: (row) => (row.is_connected ? i18n.t('usr.connectedYes') : i18n.t('usr.connectedNo')),
  },
  { key: 'tenant_id', header: i18n.t('tnt.entity'), cell: (row) => (row.tenant_id ? row.tenant_id.slice(0, 8) : '—') },
  { key: 'user_id', header: i18n.t('usr.entity'), sortable: true, cell: (row) => row.user_id.slice(0, 8) },
];
