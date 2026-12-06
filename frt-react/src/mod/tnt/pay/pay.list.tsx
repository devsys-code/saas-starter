import type { TranslationKey } from '../../../cor/i18n/translations.ts';
import type { ColumnDef } from '../../../shr/cmp/tbl/table.tsx';
import { TrafficStatusBadge } from '../../../shr/cmp/uix/status-badge.tsx';
import {
  formatCurrency,
  formatDateOnly,
  formatIsoDate,
  shortUuid,
} from '../../../shr/utl/format.utl.ts';
import type { Payment } from './pay.type.ts';

type TranslateFn = (key: TranslationKey, vars?: Record<string, string | number>) => string;

export const getPaymentColumns = (t: TranslateFn): ColumnDef<Payment>[] => [
  {
    key: 'amount',
    header: t('pay.amount'),
    sortable: true,
    align: 'right',
    filter: { type: 'numberRange', minKey: 'amount_min', maxKey: 'amount_max' },
    render: (row) => <span className="font-medium">{formatCurrency(row.amount, row.currency)}</span>,
    csvAccessor: (row) => row.amount,
  },
  {
    key: 'currency',
    header: t('pay.currency'),
    sortable: true,
    filter: { type: 'text', keyPrefix: 'currency', placeholder: 'USD, EUR...' },
    render: (row) => <span>{row.currency}</span>,
    csvAccessor: (row) => row.currency,
  },
  {
    key: 'subscription_id',
    header: t('pay.subscription'),
    sortable: true,
    filter: { type: 'exact', key: 'subscription_id', placeholder: t('filter.exactPlaceholder') },
    render: (row) => (
      <span className="font-mono text-[11px] text-muted-foreground" title={row.subscription_id}>
        {shortUuid(row.subscription_id)}
      </span>
    ),
    csvAccessor: (row) => row.subscription_id,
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
    key: 'paid_at',
    header: t('pay.paidCol'),
    sortable: true,
    filter: { type: 'date', keyPrefix: 'paid_at' },
    render: (row) => <span className="text-muted-foreground">{formatDateOnly(row.paid_at)}</span>,
    csvAccessor: (row) => row.paid_at,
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
