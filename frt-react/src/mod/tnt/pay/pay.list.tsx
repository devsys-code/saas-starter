import type { TranslationKey } from '../../../cor/i18n/translations.ts';
import type { ColumnDef } from '../../../shr/cmp/tbl/table.tsx';
import { TrafficStatusBadge } from '../../../shr/cmp/uix/status-badge.tsx';
import { formatDateOnly, formatIsoDate, shortUuid } from '../../../shr/utl/format.utl.ts';
import type { Payment } from './pay.type.ts';

type TranslateFn = (key: TranslationKey, vars?: Record<string, string | number>) => string;

export const getPaymentColumns = (t: TranslateFn): ColumnDef<Payment>[] => [
  {
    key: 'amount',
    header: t('pay.amount'),
    sortable: true,
    align: 'right',
    filter: { type: 'numberRange', minKey: 'amount_min', maxKey: 'amount_max' },
    render: (row) => <span className="font-mono font-medium">{row.amount}</span>,
    csvAccessor: (row) => row.amount,
  },
  {
    key: 'exchange_rate',
    header: t('pay.exchangeRate'),
    sortable: true,
    render: (row) => <span className="font-mono text-muted-foreground">{row.exchange_rate}</span>,
    csvAccessor: (row) => row.exchange_rate,
  },
  {
    key: 'base_amount',
    header: t('pay.baseAmount'),
    sortable: true,
    align: 'right',
    filter: { type: 'numberRange', minKey: 'base_amount_min', maxKey: 'base_amount_max' },
    render: (row) => <span className="font-mono font-semibold">{row.base_amount}</span>,
    csvAccessor: (row) => row.base_amount,
  },
  {
    key: 'currency_id',
    header: t('pay.currency'),
    sortable: true,
    filter: { type: 'exact', key: 'currency_id', placeholder: t('filter.exactPlaceholder') },
    render: (row) => (
      <span className="font-mono text-[11px] text-muted-foreground" title={row.currency_id}>
        {shortUuid(row.currency_id)}
      </span>
    ),
    csvAccessor: (row) => row.currency_id,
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
