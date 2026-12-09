import type { TranslationKey } from '../../../cor/i18n/translations.ts';
import type { ColumnDef } from '../../../shr/cmp/tbl/table.tsx';
import { ActiveStatusBadge } from '../../../shr/cmp/uix/status-badge.tsx';
import type { Currency } from './cur.type.ts';

type TranslateFn = (key: TranslationKey, vars?: Record<string, string | number>) => string;

export const getCurrencyColumns = (t: TranslateFn): ColumnDef<Currency>[] => [
  {
    key: 'code',
    header: t('cur.code'),
    sortable: true,
    filter: { type: 'exact', key: 'code', placeholder: 'USD' },
    render: (row) => <span className="font-mono font-semibold">{row.code}</span>,
    csvAccessor: (row) => row.code,
  },
  {
    key: 'name',
    header: t('cur.name'),
    sortable: true,
    filter: { type: 'text', keyPrefix: 'name', placeholder: t('common.search') },
    render: (row) => <span className="font-medium">{row.name}</span>,
    csvAccessor: (row) => row.name,
  },
  {
    key: 'symbol',
    header: t('cur.symbol'),
    render: (row) => <span>{row.symbol}</span>,
    csvAccessor: (row) => row.symbol,
  },
  {
    key: 'decimals',
    header: t('cur.decimals'),
    sortable: true,
    render: (row) => <span className="font-mono">{row.decimals}</span>,
    csvAccessor: (row) => row.decimals,
  },
  {
    key: 'is_base',
    header: t('cur.isBase'),
    sortable: true,
    filter: {
      type: 'select',
      key: 'is_base',
      options: [
        { value: 'true', label: t('common.yes') },
        { value: 'false', label: t('common.no') },
      ],
    },
    render: (row) => <span>{row.is_base ? t('common.yes') : t('common.no')}</span>,
    csvAccessor: (row) => String(row.is_base),
  },
  {
    key: 'allows_subscription',
    header: t('cur.allowsSubscription'),
    sortable: true,
    filter: {
      type: 'select',
      key: 'allows_subscription',
      options: [
        { value: 'true', label: t('common.yes') },
        { value: 'false', label: t('common.no') },
      ],
    },
    render: (row) => (
      <span>{row.allows_subscription ? t('common.yes') : t('common.no')}</span>
    ),
    csvAccessor: (row) => String(row.allows_subscription),
  },
  {
    key: 'is_active',
    header: t('common.active'),
    sortable: true,
    render: (row) => <ActiveStatusBadge isActive={row.is_active} />,
    csvAccessor: (row) => String(row.is_active),
  },
];
