import type { TranslationKey } from '../../../cor/i18n/translations.ts';
import type { ColumnDef } from '../../../shr/cmp/tbl/table.tsx';
import { TrafficStatusBadge } from '../../../shr/cmp/uix/status-badge.tsx';
import { formatDateOnly, formatIsoDate, shortUuid } from '../../../shr/utl/format.utl.ts';
import type { Subscription } from './sub.type.ts';

type TranslateFn = (key: TranslationKey, vars?: Record<string, string | number>) => string;

export const getSubscriptionColumns = (t: TranslateFn): ColumnDef<Subscription>[] => [
  {
    key: 'plan_name',
    header: t('sub.plan'),
    sortable: true,
    filter: { type: 'text', keyPrefix: 'plan_name', placeholder: t('common.search') },
    render: (row) => <span className="font-medium">{row.plan_name}</span>,
    csvAccessor: (row) => row.plan_name,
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
    key: 'currency_id',
    header: t('sub.currency'),
    sortable: true,
    render: (row) => (
      <span className="font-mono text-[11px] text-muted-foreground" title={row.currency_id}>
        {shortUuid(row.currency_id)}
      </span>
    ),
    csvAccessor: (row) => row.currency_id,
  },
  {
    key: 'amount',
    header: t('sub.amount'),
    sortable: true,
    align: 'right',
    filter: { type: 'numberRange', minKey: 'amount_min', maxKey: 'amount_max' },
    render: (row) => <span className="font-mono font-medium">{row.amount}</span>,
    csvAccessor: (row) => row.amount,
  },
  {
    key: 'status',
    header: t('common.status'),
    sortable: true,
    filter: {
      type: 'select',
      key: 'status',
      options: [
        { value: 'green', label: t('status.green') },
        { value: 'yellow', label: t('status.yellow') },
        { value: 'red', label: t('status.red') },
      ],
    },
    render: (row) => <TrafficStatusBadge status={row.status} />,
    csvAccessor: (row) => row.status,
  },
  {
    key: 'start_date',
    header: t('sub.startCol'),
    sortable: true,
    filter: { type: 'date', keyPrefix: 'start_date' },
    render: (row) => <span className="text-muted-foreground">{formatDateOnly(row.start_date)}</span>,
    csvAccessor: (row) => row.start_date,
  },
  {
    key: 'end_date',
    header: t('sub.endCol'),
    sortable: true,
    filter: { type: 'date', keyPrefix: 'end_date' },
    render: (row) => <span className="text-muted-foreground">{formatDateOnly(row.end_date)}</span>,
    csvAccessor: (row) => row.end_date,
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
