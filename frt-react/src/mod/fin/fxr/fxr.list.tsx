import type { TranslationKey } from '../../../cor/i18n/translations.ts';
import type { ColumnDef } from '../../../shr/cmp/tbl/table.tsx';
import { ActiveStatusBadge } from '../../../shr/cmp/uix/status-badge.tsx';
import { formatIsoDate, shortUuid } from '../../../shr/utl/format.utl.ts';
import type { ExchangeRate } from './fxr.type.ts';

type TranslateFn = (key: TranslationKey, vars?: Record<string, string | number>) => string;

export const getExchangeRateColumns = (t: TranslateFn): ColumnDef<ExchangeRate>[] => [
  {
    key: 'from_currency_id',
    header: t('fxr.fromCurrency'),
    sortable: true,
    render: (row) => (
      <span className="font-mono text-[11px] text-muted-foreground" title={row.from_currency_id}>
        {shortUuid(row.from_currency_id)}
      </span>
    ),
    csvAccessor: (row) => row.from_currency_id,
  },
  {
    key: 'to_currency_id',
    header: t('fxr.toCurrency'),
    sortable: true,
    render: (row) => (
      <span className="font-mono text-[11px] text-muted-foreground" title={row.to_currency_id}>
        {shortUuid(row.to_currency_id)}
      </span>
    ),
    csvAccessor: (row) => row.to_currency_id,
  },
  {
    key: 'rate',
    header: t('fxr.rate'),
    sortable: true,
    filter: { type: 'numberRange', minKey: 'rate_min', maxKey: 'rate_max' },
    render: (row) => <span className="font-mono font-medium">{row.rate}</span>,
    csvAccessor: (row) => row.rate,
  },
  {
    key: 'effective_at',
    header: t('fxr.effectiveAt'),
    sortable: true,
    filter: { type: 'date', keyPrefix: 'effective_at' },
    render: (row) => <span>{formatIsoDate(row.effective_at)}</span>,
    csvAccessor: (row) => row.effective_at,
  },
  {
    key: 'source',
    header: t('fxr.source'),
    sortable: true,
    filter: { type: 'text', keyPrefix: 'source', placeholder: t('common.search') },
    render: (row) => <span>{row.source ?? '—'}</span>,
    csvAccessor: (row) => row.source ?? '',
  },
  {
    key: 'is_active',
    header: t('common.active'),
    sortable: true,
    render: (row) => <ActiveStatusBadge isActive={row.is_active} />,
    csvAccessor: (row) => String(row.is_active),
  },
];
