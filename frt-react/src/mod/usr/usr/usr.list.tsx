import type { TranslationKey } from '../../../cor/i18n/translations.ts';
import type { ColumnDef } from '../../../shr/cmp/tbl/table.tsx';
import { Badge } from '../../../shr/cmp/uix/badge.tsx';
import { ActiveStatusBadge } from '../../../shr/cmp/uix/status-badge.tsx';
import { formatIsoDate, shortUuid } from '../../../shr/utl/format.utl.ts';
import type { UserRecord } from './usr.type.ts';

type TranslateFn = (key: TranslationKey, vars?: Record<string, string | number>) => string;

const ROLE_FILTER_OPTIONS = [
  { value: 'tenant', label: 'Tenant' },
  { value: 'admin', label: 'Admin' },
  { value: 'member', label: 'Member' },
  { value: 'viewer', label: 'Viewer' },
];

export const getUserColumns = (t: TranslateFn): ColumnDef<UserRecord>[] => [
  {
    key: 'email',
    header: t('usr.email'),
    sortable: true,
    filter: { type: 'text', keyPrefix: 'email', placeholder: t('common.search') },
    render: (row) => <span className="font-medium">{row.email}</span>,
    csvAccessor: (row) => row.email,
  },
  {
    key: 'role',
    header: t('auth.role'),
    sortable: true,
    filter: { type: 'select', key: 'role', options: ROLE_FILTER_OPTIONS },
    render: (row) => <Badge variant="primary">{row.role}</Badge>,
    csvAccessor: (row) => row.role,
  },
  {
    key: 'tenant_id',
    header: t('tnt.entity'),
    sortable: true,
    filter: { type: 'exact', key: 'tenant_id', placeholder: t('filter.exactPlaceholder') },
    render: (row) => (
      <span className="font-mono text-[11px] text-muted-foreground" title={row.tenant_id}>
        {shortUuid(row.tenant_id)}
      </span>
    ),
    csvAccessor: (row) => row.tenant_id,
  },
  {
    key: 'is_connected',
    header: t('usr.connected'),
    render: (row) => (
      <Badge variant={row.is_connected ? 'success' : 'outline'}>
        {row.is_connected ? t('usr.connectedYes') : t('usr.connectedNo')}
      </Badge>
    ),
    csvAccessor: (row) => (row.is_connected ? t('usr.connectedYes') : t('usr.connectedNo')),
  },
  {
    key: 'is_active',
    header: t('common.status'),
    sortable: true,
    render: (row) => <ActiveStatusBadge isActive={row.is_active} />,
    csvAccessor: (row) => (row.is_active ? t('common.active') : t('common.deleted')),
  },
  {
    key: 'created_at',
    header: t('common.createdAt'),
    sortable: true,
    filter: { type: 'date', keyPrefix: 'created_at' },
    render: (row) => <span className="text-muted-foreground">{formatIsoDate(row.created_at)}</span>,
    csvAccessor: (row) => row.created_at,
  },
];
