import type { I18nService } from '../../../cor/i18n/i18n.service';
import type { ColumnDef } from '../../../shr/tbl/crud-table';
import type { UserRecord } from './usr.type';

export const userColumns = (i18n: I18nService): ColumnDef<UserRecord>[] => [
  { key: 'email', header: i18n.t('usr.email'), sortable: true, cell: (row) => row.email },
  { key: 'role', header: i18n.t('auth.role'), sortable: true, cell: (row) => row.role },
  {
    key: 'is_connected',
    header: i18n.t('usr.connected'),
    cell: (row) => (row.is_connected ? i18n.t('usr.connectedYes') : i18n.t('usr.connectedNo')),
  },
  { key: 'created_at', header: i18n.t('common.createdAt'), sortable: true, cell: (row) => row.created_at },
];
