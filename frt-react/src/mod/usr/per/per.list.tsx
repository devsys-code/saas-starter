import type { TranslationKey } from '../../../cor/i18n/translations.ts';
import type { ColumnDef } from '../../../shr/cmp/tbl/table.tsx';
import { Badge } from '../../../shr/cmp/uix/badge.tsx';
import { ActiveStatusBadge } from '../../../shr/cmp/uix/status-badge.tsx';
import { formatIsoDate, shortUuid } from '../../../shr/utl/format.utl.ts';
import type { Person } from './per.type.ts';

type TranslateFn = (key: TranslationKey, vars?: Record<string, string | number>) => string;

export const getPersonColumns = (t: TranslateFn): ColumnDef<Person>[] => [
  {
    key: 'first_name',
    header: t('per.firstName'),
    sortable: true,
    filter: { type: 'text', keyPrefix: 'first_name', placeholder: t('common.search') },
    render: (row) => <span className="font-medium">{row.first_name}</span>,
    csvAccessor: (row) => row.first_name,
  },
  {
    key: 'last_name',
    header: t('per.lastName'),
    sortable: true,
    filter: { type: 'text', keyPrefix: 'last_name', placeholder: t('common.search') },
    render: (row) => <span className="font-medium">{row.last_name}</span>,
    csvAccessor: (row) => row.last_name,
  },
  {
    key: 'phone',
    header: t('per.phone'),
    sortable: true,
    filter: { type: 'text', keyPrefix: 'phone', placeholder: t('common.search') },
    render: (row) => <span className="text-muted-foreground">{row.phone ?? '—'}</span>,
    csvAccessor: (row) => row.phone,
  },
  {
    key: 'email',
    header: t('usr.email'),
    render: (row) => <span className="font-medium">{row.email ?? '—'}</span>,
    csvAccessor: (row) => row.email ?? '',
  },
  {
    key: 'role',
    header: t('auth.role'),
    render: (row) => (row.role ? <Badge variant="primary">{row.role}</Badge> : <span>—</span>),
    csvAccessor: (row) => row.role ?? '',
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
    key: 'tenant_id',
    header: t('tnt.entity'),
    render: (row) => (
      <span className="font-mono text-[11px] text-muted-foreground" title={row.tenant_id}>
        {row.tenant_id ? shortUuid(row.tenant_id) : '—'}
      </span>
    ),
    csvAccessor: (row) => row.tenant_id ?? '',
  },
  {
    key: 'user_id',
    header: t('usr.entity'),
    sortable: true,
    filter: { type: 'exact', key: 'user_id', placeholder: t('filter.exactPlaceholder') },
    render: (row) => (
      <span className="font-mono text-[11px] text-muted-foreground" title={row.user_id}>
        {shortUuid(row.user_id)}
      </span>
    ),
    csvAccessor: (row) => row.user_id,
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
